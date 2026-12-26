# RETURN · Research behind the instrument

**NLT143 RESEARCH** · David T Phung · [@davidtphung](https://x.com/davidtphung)
Independent design study · Annotated reading guide

A musician asks for one note. The instrument may play it even if a message goes missing. **What can a tap honestly tell the musician?** The proposal gives the tap one meaning. A sensor reported contact on the requested chime for the current request. The player decides what to do next.

## 01 · Has anyone played a physical instrument through a BCI?

Tim Mullen, Richard Warp and Adam Jansch (2011). [Minding the (Transatlantic) Gap: An Internet-Enabled Acoustic Brain-Computer Music Interface](https://doi.org/10.5281/zenodo.1178117). *New Interfaces for Musical Expression*, 469–472. [Conference paper](https://nime.org/proceedings/2011/nime2011_469.pdf)

The authors describe a performance connecting noninvasive EEG to robotic acoustic instruments over the internet, with feedback. This is prior art for the physical loop. It leaves an everyday design question open. If a player hears a note but the controller loses the contact report, should the instrument try again?

**Design decision.** Hold further strikes and tell the player what is unknown. An automatic retry could turn a single note into a pair. Test this by dropping only the contact report and leaving the sound on.

## 02 · Where does the gesture begin?

Jonathan R. Wolpaw, Niels Birbaumer, Dennis J. McFarland, Gert Pfurtscheller and Theresa M. Vaughan (2002). [Brain-computer interfaces for communication and control](https://doi.org/10.1016/S1388-2457%2802%2900057-3). *Clinical Neurophysiology*, 113(6), 767–791.

The review separates acquisition of brain activity, extraction of useful features, translation into control signals and action by an output device. That distinction matters even when different inputs produce an identical event on screen.

**Design decision.** Keep the input source visible. A switch can exercise the command sequence. Jaw muscle activity is EMG, and eye movement recorded electrically is EOG. None of these tests establishes that an EEG decoder can distinguish a deliberate selection from rest. A future decoder needs separate tests of missed selections and unintended activations during quiet periods.

## 03 · Who gets to define a successful performance?

Emma Frid (2019). [Accessible Digital Musical Instruments—A Review of Musical Interfaces in Inclusive Music Practice](https://doi.org/10.3390/mti3030057). *Multimodal Technologies and Interaction*, 3(3), 57.

The review surveys accessible instruments across different ways of moving and making music. A key design variable is the mapping between what the performer can comfortably do and what that action changes in the sound.

**Design decision.** Ask the musician to teach the designer a short phrase, including a meaningful pause. Let the player choose how to select a note and where, if anywhere, a cue would be comfortable. Ask which parts of the phrase still feel like their own playing. Record the answer alongside timing and errors.

## 04 · Which part of the task should the machine take over?

John E. Downey and colleagues (2016). [Blending of brain-machine interface and vision-guided autonomous robotics improves neuroprosthetic arm performance during grasping](https://doi.org/10.1186/s12984-016-0134-9). *Journal of NeuroEngineering and Rehabilitation*, 13, 28.

Two participants used a robotic arm with and without vision-guided grasp assistance. Both completed object transfers more successfully with assistance. A grasp has a relatively clear physical goal. In music, the next note may be deliberately unexpected.

**Design decision.** Offer a musical suggestion without playing it. Include a deliberately unexpected note and a rest in the task. Check whether a player can perform both while the machine proposes something else. Suggestion acceptance alone would reward conformity.

## 05 · What does it cost to disagree?

Saleema Amershi and colleagues (2019). [Guidelines for Human-AI Interaction](https://doi.org/10.1145/3290605.3300233). *CHI Conference on Human Factors in Computing Systems*, 1–13.

The guidelines include making assistance easy to dismiss and mistakes easy to correct. Dismissal and correction have different costs when an output is audible. A correction after a strike cannot erase the sound from a performance.

**Design decision.** Show the reason for a suggestion and keep the original note choices available. Count the extra switch presses needed to choose a different note. A simple rule is enough to test this interaction before investing in prediction.

## 06 · Does a vibration request mean the player felt a tap?

Seungmoon Choi and Katherine J. Kuchenbecker (2013). [Vibrotactile Display: Perception, Technology, and Applications](https://doi.org/10.1109/JPROC.2012.2221071). *Proceedings of the IEEE*, 101(9), 2093–2104.

The review connects perception with actuator and display design. The same software command can produce different physical movement across devices. Sensitivity also varies by contact site and person.

**Design decision.** Separate the command log, independently measured actuator movement and the player's report. Check comfort and perception with permission before comparing conditions. Keep a visible alternative and allow the musician to decline touch. An unavailable or imperceptible cue cannot support a claim about tactile feedback.

## 07 · How far can a result about restored touch travel?

Sharlene N. Flesher and colleagues (2021). [A brain-computer interface that evokes tactile sensations improves robotic arm control](https://doi.org/10.1126/science.abd0380). *Science*, 372(6544), 831–836.

In a robotic arm task, a participant received tactile information through intracortical stimulation. This gives a concrete example of feeding information about physical contact back to an operator. A vibration at the skin uses a different pathway. The study supplies no effect size for a musician playing RETURN.

**Design decision.** Compare the same instrument with and without an optional, perceptible tap. Keep sound, visual status, delays and input rules identical. Ask what the musician thought happened immediately after an uncertain event. Count attempts to repeat an action even when software blocks the second strike.

---

### Source and evidence limits

This is a design reading list. Bibliographic records and DOI strings were cross-checked against public bibliographies. The [NIME proceedings record](https://github.com/NIME-conference/NIME-bibliography/blob/1bb4f9c3a2aa89d09bdfa69941d5505b4f839245/paper_proceedings/nime2011.bib) for item 01 and a [bibliographic copy of the abstract](https://github.com/stes/msne/blob/974fdcc9e6b84a24d809b96fbb5d0f7c5177bd8e/msne%20seminar/references.bib) for item 04 were available for direct review. Full texts and publisher records were unavailable for independent verification in this workspace. Each design decision is a proposal for RETURN. The cited authors did not evaluate this prototype.
