'use strict';

function canHitDirect(ball) {
    return ball.x + ball.radius < width / 2;
}

// Four canvas units per centimetre. Compare centre distances to a tenth of a millimetre.
function approachDistance(cue, jack) {
    return Math.round(Math.hypot(cue.x-jack.x, cue.y-jack.y) * 25);
}

function approachWinner(white, red) {
    if (white === red) return null;
    return white < red ? 'white' : 'red';
}

class PinShot {
    constructor() {
        this.fallen = new Set();
        this.contacted = false;
        this.viaFar = false;
        this.nearFirst = false;
        this.farFirst = false;
        this.foul = false;
        this.ownCount = 0;
    }

    get drank() { return this.ownCount > 0; }
    get count() { return this.fallen.size; }
    get central() { return this.fallen.has(0); }
    get points() {
        const whites = this.count - Number(this.central);
        const centerValue = this.central ? (whites ? 4 : 5) : 0;
        return whites * 2 + centerValue + (this.farFirst ? this.count : 0);
    }

    record(ball, own) {
        const reach = ball.radius + castle.pinRadius;
        if (Math.abs(ball.x - castle.x) > castle.distance + reach ||
            Math.abs(ball.y - castle.y) > castle.distance + reach) return;
        for (let index = 0; index < castle.pins.length; index++) {
            if (this.fallen.has(index)) continue;
            const pin = castle.pins[index];
            if ((ball.x - pin.x) ** 2 + (ball.y - pin.y) ** 2 > reach ** 2) continue;
            this.fallen.add(index);
            if (own) this.ownCount++;
        }
    }
}

function shotSubsteps(speedComponent, radius) {
    return Math.max(1, Math.ceil(speedComponent / (radius / 2)));
}

// Use the same contacts, rail order and scoring for live shots and AI predictions.
function advanceShot(cue, rival, jack, result) {
    const fastest = Math.max(Math.abs(cue.vx), Math.abs(cue.vy), Math.abs(rival.vx), Math.abs(rival.vy), Math.abs(jack.vx), Math.abs(jack.vy));
    const steps = shotSubsteps(fastest, cue.radius);
    for (let i = 0; i < steps; i++) {
        const rail = cue.update(1 / steps);
        rival.update(1 / steps);
        jack.update(1 / steps);
        if (rail === 'near' && !result.viaFar) result.nearFirst = true;
        if (rail === 'far' && !result.contacted) {
            result.viaFar = true;
            if (!result.count && !result.nearFirst) result.farFirst = true;
        }
        const rivalDirect = canHitDirect(rival), jackDirect = canHitDirect(jack);
        const hitRival = checkCollision(cue, rival);
        const hitJack = checkCollision(cue, jack);
        checkCollision(rival, jack);
        if (!result.contacted && (hitRival || hitJack)) {
            result.contacted = true;
            if (!result.viaFar && ((hitRival && !rivalDirect) || (hitJack && !jackDirect))) {
                result.foul = true;
                return;
            }
        }
        result.record(cue, true);
        result.record(rival, false);
        result.record(jack, false);
    }
}
