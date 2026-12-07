'use strict';

// Arcade awards the red player a point only when white alone touches the castle.
function* arcadeShots() {
    const r = redBall.radius;
    const drag = (1 - FRICTION) * .1;
    const factor = Number(document.getElementById('difficultyLevel').value);
    const diagonal = Math.hypot(width, height);
    const pins = castle.pins;
    let best;
    for (const pin of pins) {
        const routes = [pin, { x: 2 * r - pin.x, y: pin.y }, { x: 2 * (width - r) - pin.x, y: pin.y },
            { x: pin.x, y: 2 * r - pin.y }, { x: pin.x, y: 2 * (height - r) - pin.y }];
        for (const target of routes) {
            const dx = target.x - whiteBall.x, dy = target.y - whiteBall.y;
            const length = Math.hypot(dx, dy);
            if (length < .01) continue;
            const ux = dx / length, uy = dy / length;
            const impact = { x: whiteBall.x - ux * 2 * r, y: whiteBall.y - uy * 2 * r };
            const starts = [redBall, { x: impact.x - ux * r * 2, y: impact.y - uy * r * 2 }];
            for (const start of starts) {
                if (!validPlacement(start.x, start.y, whiteBall)) continue;
                const angle = Math.atan2(impact.y - start.y, impact.x - start.x);
                const approach = Math.hypot(impact.x - start.x, impact.y - start.y);
                const transfer = Math.max(.18, .9 * (Math.cos(angle) * ux + Math.sin(angle) * uy));
                const required = Math.sqrt(2 * drag * (approach + length / transfer ** 2));
                for (const extra of [1.12, 1.65]) {
                    const speed = Math.min(diagonal / factor, Math.max(.6, required * extra));
                    const cue = new Ball(start.x, start.y, BALL_DIAMETER, 'red');
                    const rival = new Ball(whiteBall.x, whiteBall.y, BALL_DIAMETER, 'white');
                    cue.applyForce(speed * Math.cos(angle), speed * Math.sin(angle));
                    let hitRed = false, hitWhite = false, steps = 0, nearest = length;
                    while ((cue.vx || cue.vy || rival.vx || rival.vy) && steps < 4000) {
                        rival.update();
                        cue.update();
                        checkCollision(rival, cue);
                        hitRed ||= castle.checkCollision(cue);
                        hitWhite ||= castle.checkCollision(rival);
                        nearest = Math.min(nearest, Math.hypot(rival.x - castle.x, rival.y - castle.y));
                        steps++;
                        if (hitRed) break;
                    }
                    const wins = hitWhite && !hitRed && !cue.vx && !cue.vy && !rival.vx && !rival.vy;
                    const score = (wins ? 10000 : hitRed ? -10000 : 0) - nearest - steps / 100;
                    if (!best || score > best.score) best = { x: start.x, y: start.y, angle, power: 100 * speed * factor / diagonal, score };
                    yield;
                    if (wins) return best;
                }
            }
        }
    }
    return best;
}
