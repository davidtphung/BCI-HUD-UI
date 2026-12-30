# MC_Maze_Large workshop data

**Data** · Mark Churchland and Matthew Kaufman (2022), [MC_Maze_Large, macaque primary motor and dorsal premotor cortex spiking activity during delayed reaching](https://dandiarchive.org/dandiset/000138/draft). DANDI 000138, one rhesus macaque, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Metadata and license snapshot](https://github.com/dandisets/000138/blob/9b727ec8af566ba7288d8f8a0250579dd84ad495/dandiset.yaml). [Neural population dynamics during reaching](https://doi.org/10.1038/nature11129). [Neural Latents Benchmark](https://neurallatents.github.io/).

**Derivative** · [CATNIP Laboratory, Latent dynamics workshop](https://github.com/catniplab/latent_dynamics_workshop/blob/2b7e8ef2daa06515d6e4fccdc7f3d317967caab6/mc_maze/data/monkey.hdf5). The [script at the file revision](https://github.com/catniplab/latent_dynamics_workshop/blob/72e00f87c4a1ddaa5e251dfcc224dac12cd09b9f/mc_maze/data_preprocessing.py) names 000138, converts sorted spikes to 5 ms counts and offsets the velocity window by 80 ms. The stored train and validation keys contain 499 reaches. No official hidden test scores or validation trial-type labels are supplied here. The exact original NWB file revision is unknown.

**Changes** · NLT143 RESEARCH, Brainweave Ledger, 28 December 2026. Count values recoded losslessly as integers. Retained the original ordering and numeric velocity values. Aligned overlapping windows with the reported timing, marked uncertain units and absent coordinates, and calculated research predictions. The two-dimensional motion data are offline estimates from the source. A trial excerpt is one reach from the same animal. No claim of anatomical localization of an individual unit, live forecasting, human transfer, clinical utility or author endorsement.

**Workshop software notice**

~~~
MIT License

Copyright (c) 2022 CATNIP Laboratory

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

~~~
