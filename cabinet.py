"""Export Signal Room's filter cabinet as a mono IR for MOD Desktop."""
import argparse
import math
import wave
import struct

def impulse(rate, brightness):
    def pole(hz):
        return 1 - math.exp(-2 * math.pi * hz / rate)

    bass = top = roll = 0.0
    a, b, c = map(pole, (95, 4900, 5100))
    for i in range(round(rate * .03)):
        x = float(i == 0)
        bass += a * (x - bass)
        top += b * (x - bass - top)
        roll += c * (top - roll)
        yield roll + (top - roll) * brightness / 100

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', help='New WAV filename')
    parser.add_argument('--rate', type=int, choices=[44100, 48000, 96000], default=48000)
    parser.add_argument('--brightness', type=int, default=52)
    args = parser.parse_args()
    if not 0 <= args.brightness <= 100:
        parser.error('Brightness must be between 0 and 100')
    samples = list(impulse(args.rate, args.brightness))
    gain = 28000 / max(map(abs, samples))
    with open(args.output, 'xb') as file, wave.open(file, 'wb') as wav:
        wav.setparams((1, 2, args.rate, 0, 'NONE', 'uncompressed'))
        wav.writeframes(b''.join(struct.pack('<h', round(x * gain)) for x in samples))
