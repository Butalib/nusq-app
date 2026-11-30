# Design lookup (ui-ux-pro-max)

`ui-ux-pro-max` is a separate open-source skill (github.com/nextlevelbuilder/ui-ux-pro-max-skill, MIT). It keeps its knowledge in CSV files and a Python search script, so nothing large enters the context.

## Requirements

- Python 3.
- The skill installed for the tool in use. Its CLI: `npm install -g ui-ux-pro-max-cli`, then `uipro init --ai <tool>`. Check `uipro init --help` for the tool names.
- Find its folder in the tool's skills directory. Do not assume the location. Do not use a tool-specific plugin-root variable; use the folder you found.

## Pick one mode

| Situation | Command |
|---|---|
| New product or page, whole visual direction | `python <folder>/scripts/search.py "<product type> <industry> <keywords>" --design-system -p "<project>"` |
| One targeted concern | `python <folder>/scripts/search.py "<one intent, 2-5 words>" --domain <domain>` |
| Implementation rules for the stack | `python <folder>/scripts/search.py "<query>" --stack angular` |
| Arabic or other RTL interface | add `--rtl` to `style` and `product` searches |

Run `python <folder>/scripts/search.py --help` to see the valid `--domain` and `--stack` values. Do not guess them.

- Angular web: `--stack angular`.
- Ionic: that skill has no Ionic stack. Use `--stack angular` for component rules and the Ionic section of `SKILL.md` for mobile rules.
- `--tokens css` or `--tokens dtcg` works only together with `--design-system`.

## Trust rules

- One intent per query, 2-5 words.
- Check the returned domain and top result against the product and platform before applying it.
- Empty or off-topic result: retry once, narrower. Still nothing: say no verified match was found and mark any general advice as a fallback.
- Never persist unverified output.
- `--persist` writes `design-system/<project>/MASTER.md`. Use it only with the user's agreement, always with `--output-dir <project root>`. If `MASTER.md` exists, read it first. Never `--force` without explicit permission.
- Results are recommendations. The spec and the repo's existing tokens win on conflict.
