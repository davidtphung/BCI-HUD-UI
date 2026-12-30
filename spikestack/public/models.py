"""Small causal count decoders. Each forward pass starts a fresh reach."""

import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

from .maze import BINS, UNITS

WIDTH = 24
SCORE = slice(16, 94)


def history(counts):
    """Strictly past 16-bin sums. The first feature is zero at every reach."""
    n = counts.shape[1]
    c = np.cumsum(counts, axis=1, dtype=np.float64)
    prefix = np.pad(c, ((0, 0), (1, 0), (0, 0)))
    return prefix[:, :n] - prefix[:, np.maximum(0, np.arange(n) - 16)]


def normalize(train):
    sample = train[:, SCORE].reshape(-1, train.shape[-1])
    sd = sample.std(axis=0)
    return sample.mean(axis=0), np.where(sd == 0, 1, sd)


class Ridge:
    def __init__(self, x, y):
        u, v = x[:, SCORE].reshape(-1, UNITS), y[:, SCORE].reshape(-1, 2)
        self.w = np.linalg.solve(u.T @ u + 100 * np.eye(UNITS), u.T @ v)

    def __call__(self, x):
        return x @ self.w

    def step(self, x, i, state):
        return x @ self.w, None


class TimeOnly:
    def __init__(self, x, y):
        self.mean = y.mean(axis=0)

    def __call__(self, x):
        return np.broadcast_to(self.mean, (len(x),) + self.mean.shape)

    def step(self, x, i, state):
        return self.mean[None, i], None


class Kalman:
    """State = normalized velocity, observation = normalized spike count sums."""

    def __init__(self, x, y):
        v = y[:, SCORE]
        past = v[:, :-1].reshape(-1, 2)
        future = v[:, 1:].reshape(-1, 2)
        a = np.linalg.lstsq(past, future, rcond=None)[0].T
        q = np.cov((future - past @ a.T).T) + 1e-6 * np.eye(2)
        obs, vel = x[:, SCORE].reshape(-1, UNITS), v.reshape(-1, 2)
        h = np.linalg.lstsq(vel, obs, rcond=None)[0].T
        r = np.cov((obs - vel @ h.T).T) + 0.01 * np.eye(UNITS)
        info = np.linalg.solve(r, h).T
        # No observation-dependent gating. Precompute gains over this finite reach.
        cov = np.cov(vel.T)
        self.gains = []
        for _ in range(BINS):
            prior = a @ cov @ a.T + q
            cov = np.linalg.inv(np.linalg.inv(prior) + info @ h)
            k = cov @ info
            self.gains.append(((np.eye(2) - k @ h) @ a, k))

    def step(self, x, i, state):
        transition, k = self.gains[i]
        result = x @ k.T
        if state is not None:
            result += state @ transition.T
        return result, result

    def __call__(self, x):
        state, out = None, []
        for i in range(x.shape[1]):
            value, state = self.step(x[:, i], i, state)
            out.append(value)
        return np.stack(out, axis=1)


class GRU(nn.Module):
    def __init__(self):
        super().__init__()
        self.gru = nn.GRU(UNITS, WIDTH, batch_first=True)

    def forward(self, x):
        return self.gru(x)[0]

    def step(self, x, i, state):
        z, state = self.gru(x[:, None], state)
        return z[:, 0], state


class Selective(nn.Module):
    """Input-dependent retention and a gated shortcut to the current token."""

    def __init__(self):
        super().__init__()
        self.project = nn.Linear(UNITS, 3 * WIDTH)

    def coefficients(self, x):
        value, keep, gate = self.project(x).chunk(3, dim=-1)
        # Bound the scan denominator even for all 110 consecutive minimum gates.
        return torch.tanh(value), 0.8 + 0.19 * keep.sigmoid(), gate.sigmoid()

    def forward(self, x):
        value, keep, gate = self.coefficients(x)
        decay = torch.cumprod(keep, dim=1)
        memory = decay * torch.cumsum((1 - keep) * value / decay, dim=1)
        return value + gate * (memory - value)

    def step(self, x, i, state):
        value, keep, gate = self.coefficients(x)
        state = keep * (0 if state is None else state) + (1 - keep) * value
        return value + gate * (state - value), state


class Tokens(nn.Module):
    """One causal attention block, two heads and a within-reach KV cache."""

    def __init__(self):
        super().__init__()
        self.embed = nn.Linear(UNITS, WIDTH)
        self.phase = nn.Parameter(torch.randn(BINS, WIDTH) * 0.01)
        self.qkv = nn.Linear(WIDTH, 3 * WIDTH)
        self.norm = nn.LayerNorm(WIDTH)
        self.ff = nn.Sequential(
            nn.Linear(WIDTH, 2 * WIDTH), nn.GELU(), nn.Linear(2 * WIDTH, WIDTH)
        )

    def attention(self, x, start, cache):
        h = self.embed(x) + self.phase[start:start + x.shape[1]]
        q, k, v = (
            p.reshape(len(h), -1, 2, WIDTH // 2).transpose(1, 2)
            for p in self.qkv(h).chunk(3, dim=-1)
        )
        if cache is not None:
            k = torch.cat([cache[0], k], dim=2)
            v = torch.cat([cache[1], v], dim=2)
        # In streaming mode a single query sees only cached and present tokens.
        a = F.scaled_dot_product_attention(q, k, v, is_causal=cache is None)
        z = self.norm(h + a.transpose(1, 2).flatten(2))
        return z + self.ff(z), (k, v)

    def forward(self, x):
        return self.attention(x, 0, None)[0]

    def step(self, x, i, state):
        z, state = self.attention(x[:, None], i, state)
        return z[:, 0], state


class Decoder(nn.Module):
    def __init__(self, name):
        super().__init__()
        self.core = {"gru": GRU, "selective": Selective,
                     "selective_ssl": Selective, "transformer": Tokens}[name]()
        self.readout = nn.Linear(WIDTH, 2)

    def forward(self, x):
        return self.readout(self.core(x))

    def step(self, x, i, state):
        z, state = self.core.step(x, i, state)
        return self.readout(z), state


def fit_network(name, x, y, counts, seed):
    torch.manual_seed(seed)
    model = Decoder(name)
    inp = torch.as_tensor(x, dtype=torch.float32)
    target = torch.as_tensor(y, dtype=torch.float32)

    def optimize(epochs, head, loss):
        params = list(model.core.parameters()) + list(head.parameters())
        optim = torch.optim.AdamW(params, lr=0.004)
        # Identical supervised minibatch permutations in both selective arms.
        rng = torch.Generator().manual_seed(seed)
        for _ in range(epochs):
            for batch in torch.randperm(len(x), generator=rng).split(64):
                optim.zero_grad(set_to_none=True)
                objective = loss(head(model.core(inp[batch])), batch)
                if not torch.isfinite(objective):
                    raise RuntimeError("Nonfinite objective")
                objective.backward()
                nn.utils.clip_grad_norm_(params, 1, error_if_nonfinite=True)
                optim.step()

    if name == "selective_ssl":
        forecast = nn.Linear(WIDTH, UNITS)
        nn.init.constant_(forecast.bias, -3.5)
        raw = torch.tensor(counts, dtype=torch.float32)
        # Training bin i has not entered the history for the prediction at i.
        optimize(3, forecast, lambda pred, rows: F.poisson_nll_loss(pred, raw[rows]))
    optimize(8, model.readout,
             lambda pred, rows: F.mse_loss(pred[:, SCORE], target[rows][:, SCORE]))
    return model.eval()
