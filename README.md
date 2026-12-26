# Human-Function-World-Model

## Gait Lab · 步态训练中的人机力矩分配

A bilingual, offline teaching model for treadmill walking with a robotic orthosis.
Open **index.html** in a browser. No installation, web server, patient data or network access is required.

## Try it
1. Pick **English** or 简体中文. Play a loop, play a single cycle or drag the cursor across the plot.
2. Set the gait phase to **10%**. Change assistance from **20% to 80%**. The prescribed knee moment remains +35 N·m, while the human net moment falls from +28 to +7 N·m.
3. Select mid swing (75%). The total moment is −4 N·m. Negative denotes knee flexion.
4. **Save HTML** downloads an offline copy with your chosen phase, language, rate and assistance. **Export CSV** writes 1,001 simulated samples at 0.1 percentage-point intervals, including both cycle endpoints. Omit the last row when concatenating cycles.

中文操作：直接打开 index.html，拖动步态进度或点击曲线选取时相。调整辅助比例，观察同一轨迹下人体净关节力矩的变化。可保存当前配置或导出完整周期的 CSV。

## What the model computes
- The ankle path and pelvis height are synthetic. Hip to ankle distance D and two equal 0.43 m segments give knee flexion 2 arccos(D / 0.86). Feet alternate with a 50% offset. The illustrative right stance lasts 60% of the cycle. Playback speed is visual only.
- The right knee demand is a separate signed, periodic cubic interpolation of 20 example moment samples. The robot supplies α times demand, and the human net moment is the remainder. Equal traces overlap. No external loads are measured or inferred from animation.
- This is a prescribed allocation model, not a solved inverse dynamics model or a prediction of clinical response. It assumes unchanged motion regardless of assistance. Net joint moment includes passive effects. It cannot identify voluntary effort or muscle activation. No hardware control, patient assessment or treatment recommendation.

## Rebuild and test
Use Node.js 20 or newer in this directory. No packages are required.

    node --test model.test.cjs
    node build.mjs
    node build.mjs --check

The builder embeds model.js, scene.svg and ui.js in page.html to produce the standalone index.html. Edit the sources, then regenerate the output. The exported simulation ships with no dependencies. For optional static hosting serve index.html at any path.

## Source map
- model.js — sample(phasePercent, assistancePercent) returns bilateral poses, phase labels as indices and signed total, robot and human moments in N·m. Both arguments must be finite numbers from 0 to 100.
- scene.svg — treadmill, orthosis and moving leg segments.
- ui.js — playback, live plot, scrubbing, bilingual controls and export.
- model.test.cjs — regression cases, cycle closure, phase transitions, geometric reach, torque balance and input validation.
