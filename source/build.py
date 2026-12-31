"""Puts the parts together into one page.

    python build.py ../index.html
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PARTS = """page.html data.js types.js growth.js world.js sim.js act.js market.js village.js kit.js flora.js town.js grown.js scene.js reach.js
panels.js views.js show.js bazaar.js office.js forms.js sound.js input.js cloud.js start.js tail.html""".split()


def part(name):
    with open(os.path.join(HERE, 'parts', name), encoding='utf-8') as f:
        return f.read().rstrip('\n')


out = '\n\n'.join(part(p) for p in PARTS) + '\n'
with open(sys.argv[1], 'w', encoding='utf-8', newline='\n') as f:
    f.write(out)
print(len(out.encode('utf-8')), 'bytes', out.count('\n') + 1, 'lines')
