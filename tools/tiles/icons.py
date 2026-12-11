import sys
I={
'temple':["..####..",".######.","########",".#.##.#.",".#.##.#.",".#.##.#.","########","########"],
'site':["########","#.#.####","########","#......#","#.##.#.#","#......#","#.####.#","########"],
'bot':[".######.","########","##.##.##","########","##....##",".######.","..##....",".#......"],
'ship':["...#....","...##...","...###..","...####.","...#....","########",".######.","..####.."],
'sun':["#..##..#","..####..",".######.","########","########",".######.","..####..","#..##..#"],
'maze':["########","#......#","#.####.#","#.#..#.#","#.#.##.#","#.#....#","#.######","#......."],
}
def svg(name,label):
    r=['<rect width="64" height="64" style="fill:var(--grout)"/>']
    for y,row in enumerate(I[name]):
        for x,c in enumerate(row):
            r.append(f'<rect x="{x*8+1}" y="{y*8+1}" width="7" height="7" style="fill:{"var(--gold)" if c=="#" else "var(--deep)"}"/>')
    return f'<svg width="48" height="48" viewBox="0 0 64 64" shape-rendering="crispEdges" role="img" aria-label="{label}">'+''.join(r)+'</svg>'
if __name__=='__main__':
    src=open(sys.argv[1]).read()
    import re
    src=re.sub(r'%%ICON:(\w+):([^%]+)%%',lambda m:svg(m.group(1),m.group(2)),src)
    open(sys.argv[2],'w').write(src)
