# Signal Room · DIY Pedal v2

Phase 1 is a mono guitar processor for local use. Try three complete rigs in Chrome, then build a matching board in [MOD Desktop](https://mod.audio/desktop/) for native audio and a wider range of neural models. The two hosts run independently. The cabinet is portable as a WAV file. The browser presets are local to the browser.

## First sound on a Mac

From a fresh checkout with Python 3 installed, run

```sh
cd ~/src/diyguitarv2
python3 -m http.server 8080 --bind 127.0.0.1
```

1. Plug your guitar into the Focusrite, select instrument mode, use wired headphones and turn Direct Monitor off. Turn down the headphone level. Set macOS Sound input **and** output to the interface. Avoid monitoring the laptop mic through speakers.
2. Open [Signal Room](http://127.0.0.1:8080/) in Chrome. Choose **Enable guitar** and grant microphone access. All audio stays on the device. Check the input name. If wrong, stop, select the interface, and enable again.
3. Play with Master at zero. Select the connected channel and look for movement on the IN meter. If the browser exposes just one channel, try Input 1. Avoid red peaks at the interface.
4. Start with **Glass clean**. Raise Master and headphone volume slowly. Toggle **Dry only** to compare levels. Master resets to zero on Stop.
5. Try **Long sustain** for a driven lead with 440 ms repeats or **Night pulse** for deep tremolo. Move Pulse after Echo to hear it modulate the repeats. Save a copy under a new name before switching rigs. Reload rig discards unsaved changes.
6. Stop audio and press Control-C in Terminal when finished.

If Python isn't installed, try opening index.html directly in Chrome. Use localhost if the browser restricts local audio. If latency or crackling is distracting, start with the native MOD route below.

## Neural amp and cabinet

The default amp is a soft clipper. No third-party captures are bundled. With audio enabled and Master lowered, load a local mono LSTM .nam file (one layer, input size 1, 1–16 hidden units, explicit matching sample rate). The Amp gain drives the model and Level trims the result. Use an amp-only capture with Cabinet enabled. Turn Cabinet off for a capture that already includes the speaker. This experimental loader does not support WaveNet, A2 or automatic gain calibration. Use MOD for other supported models.

Load a mono WAV impulse response up to 2 seconds long to replace the filter cabinet. The browser normalizes convolution. Match levels by ear. Amp and IR files stay in memory across presets and are lost when you close the page. Lower Master before switching files or rearranging effects. Switching may produce a transient or resume an old delay tail. Stop and restart to clear tails.

## MOD Desktop companion board

1. Stop browser monitoring. Install MOD Desktop from the link above and run standalone. Select the Focusrite for audio I/O. Try 48 kHz and a 128-frame buffer, then adjust for stability.
2. Generate a custom speaker filter from the project folder. Use an unused output filename.

```sh
python3 cabinet.py glass.wav --brightness 52 --rate 48000
```

3. Add the WAV to the speaker cabinet IR library in MOD. Use a cabinet IR loader to select it. This is a peak-normalized, 30 ms synthetic filter response. For Long sustain use 34 brightness and for Night pulse use 70.
4. Wire this starting board manually. Plugin names and controls vary by version. Pick an amp-only model in Neural Amp Modeler from your files or TONE3000. Use a low-gain clean amp to start.

| Order | Block | Glass clean | Long sustain | Night pulse |
| --- | --- | --- | --- | --- |
| 1 | Compressor | Light | Medium | Light |
| 2 | Overdrive | Off | High drive, warm tone | Low drive |
| 3 | Neural amp | Clean | Edge of breakup | Clean |
| 4 | Cabinet loader | Glass IR | Darker IR | Brighter IR |
| 5 | Tremolo | Off | Off | 4.5 Hz, 68% depth |
| 6 | Delay | 310 ms, 21% feedback | 440 ms, 38% feedback | 360 ms, 52% feedback |
| 7 | Reverb | Short | Medium | Long |

5. Connect to both headphone outputs, check levels with the effects bypassed, then enable one block at a time. Save the board in MOD. These are starting points, not a native MOD preset or a bit-exact recreation.

## Development

- **index.html** contains the UI, routing, presets and DSP. Edit stages() to change the custom Ember soft clipper or add a processor. Keep per-sample work allocation-free. Add matching controls to specs and initial values to all rigs.
- **cabinet.py** mirrors the Cabinet stage using Python's standard library. Keep coefficients in sync when changing that stage.
- Run **node test.cjs** with Node 18+ for offline checks at 44.1, 48 and 96 kHz. Tests exercise the worklet loop, pass-through, presets, echo timing and a small synthetic recurrent model. They do not exercise hardware, the browser audio graph, real captures or MOD.
- Model layout reference [NeuralAmpModelerCore LSTM](https://github.com/sdatkinson/NeuralAmpModelerCore/blob/main/NAM/lstm.cpp).
