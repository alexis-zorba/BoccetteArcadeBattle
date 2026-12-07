'use strict';

function* arcadeShots() {
    const cue = redBall, r = cue.radius;
    const drag = (1 - shotTuning.cloth) * .1;
    const factor = launchFactor;
    const diagonal = Math.hypot(width, height);
    const starts = [cue, ...[.55, .91].flatMap(x => [.16, .5, .84].map(y => ({x: x * width, y: y * height})))];
    let best;
    function* consider(start, angle, speed) {
        const a = new Ball(start.x, start.y, BALL_DIAMETER, 'red');
        const b = new Ball(whiteBall.x, whiteBall.y, BALL_DIAMETER, 'white');
        const jack = new Ball(jackBall.x, jackBall.y, JACK_DIAMETER, 'blue');
        const trial = new PinShot();
        a.applyForce(speed*Math.cos(angle), speed*Math.sin(angle));
        let steps = 0;
        while ((a.vx || a.vy || b.vx || b.vy || jack.vx || jack.vy) && !trial.foul) {
            advanceShot(a, b, jack, trial);
            if (++steps % 256 === 0) yield;
        }
        if (trial.foul) return;
        const distance = approachDistance(a, jack);
        const closest = approachWinner(approachDistance(b, jack), distance);
        const net = (trial.drank ? -trial.points : trial.points) + (closest === 'red' ? 1 : closest === 'white' ? -1 : 0);
        const power = 100 * speed * factor / diagonal;
        if (!best || net > best.net || (net === best.net && distance < best.distance))
            best = {x:start.x, y:start.y, angle, power, net, distance};
    }

    // Stop just short of the jack, directly or on a far-cushion return.
    for (const start of starts) {
        if (!validPlacement(start.x, start.y, whiteBall)) continue;
        const bank = !canHitDirect(jackBall);
        const imageX = bank ? r-(jackBall.x-r)/RESTITUTION : jackBall.x;
        const angle = Math.atan2(jackBall.y-start.y, imageX-start.x);
        let work = Math.max(1, Math.hypot(imageX-start.x,jackBall.y-start.y) - r - jackBall.radius);
        if (bank) {
            const toRail = (r-start.x)/Math.cos(angle);
            const bounceY = start.y + toRail*Math.sin(angle);
            const after = Math.hypot(jackBall.x-r, jackBall.y-bounceY);
            const retained = 1 - (1-RESTITUTION**2)*Math.cos(angle)**2;
            work = toRail + Math.max(0, after-r-jackBall.radius) / retained;
        }
        for (const scale of [.98, 1, 1.02]) {
            yield* consider(start, angle, Math.min(diagonal/factor, Math.sqrt(2*drag*work)*scale));
        }
    }

    for (const objectBall of [whiteBall, jackBall]) {
        for (const pin of castle.pins) {
            const targets = [pin, {x: 2*r-pin.x, y: pin.y}, {x: 2*(width-r)-pin.x, y: pin.y},
                {x: pin.x, y: 2*r-pin.y}, {x: pin.x, y: 2*(height-r)-pin.y}];
            for (const target of targets) {
                const dx = target.x - objectBall.x, dy = target.y - objectBall.y, length = Math.hypot(dx, dy);
                if (length < .01) continue;
                const ux = dx / length, uy = dy / length;
                const impact = {x: objectBall.x - ux*(r+objectBall.radius), y: objectBall.y - uy*(r+objectBall.radius)};
                const aligned = {x: impact.x-ux*2*r, y: impact.y-uy*2*r};
                const positions = [aligned, ...starts];
                // Choose a departure aligned with the impact AFTER the far-cushion rebound.
                if (ux > .01) {
                    const railY = impact.y - (impact.x-r)*uy/ux;
                    for (const x of [width*.58, width*.92]) positions.push({x, y: railY-(x-r)*RESTITUTION*uy/ux});
                }
                for (const start of positions) {
                    if (!validPlacement(start.x, start.y, whiteBall)) continue;
                    for (const bank of canHitDirect(objectBall) ? [false, true] : [true]) {
                        const imageX = bank ? r-(impact.x-r)/RESTITUTION : impact.x;
                        const angle = Math.atan2(impact.y-start.y, imageX-start.x);
                        const outX = Math.cos(angle) * (bank ? -RESTITUTION : 1), outY = Math.sin(angle);
                        const transfer = .9 * (outX*ux + outY*uy);
                        if (transfer < .12) continue;
                        const approach = Math.hypot(imageX-start.x, impact.y-start.y);
                        const required = Math.sqrt(2*drag*(approach + length/(transfer*transfer)));
                        for (const extra of [1.12, 1.65]) {
                            const speed = Math.min(diagonal/factor, Math.max(.6, required*extra));
                            yield* consider(start, angle, speed);
                            if (best?.net === 18) return best;
                            yield;
                        }
                    }
                }
            }
        }
    }
    if (best) return best;
    // A legal short safety shot also works when the rival blocks every attempted return.
    for (const start of starts) {
        if (validPlacement(start.x, start.y, whiteBall))
            return {x:start.x, y:start.y, angle: start.y < height/2 ? -Math.PI/2 : Math.PI/2, power:.01};
    }
}
