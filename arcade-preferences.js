'use strict';

const tuningForm = document.getElementById('tuning-form');
const tuningFields = [...tuningForm.querySelectorAll('input[type="range"]')];
const tuningKey = 'arcade-shot-profiles-v1';

function tuningValues(source) {
    return Object.fromEntries(tuningFields.map(field => {
        const value = source?.[field.id];
        const valid = Number.isFinite(value) && value >= +field.min && value <= +field.max;
        return [field.id, valid ? value : Number(field.defaultValue)];
    }));
}

function readProfiles() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(tuningKey)); } catch {}
    const slots = Array.from({length:3}, (_,i) => {
        const entry = saved?.slots?.[i];
        const name = typeof entry?.name === 'string' ? entry.name.trim().slice(0,32) : '';
        return {name:name || 'Personale ' + (i+1), values:tuningValues(entry?.values)};
    });
    const active = [0,1,2].includes(saved?.active) ? saved.active : 0;
    return {active, slots};
}

let tuningProfiles = readProfiles();
let shotTuning = tuningProfiles.slots[tuningProfiles.active].values;

function pointerPower(distance, diagonal) {
    return Math.min(100, 100 * shotTuning.pointerGain * distance / diagonal);
}

function bindShotPreferences(onSave) {
    const el = id => document.getElementById(id);
    const dialog = el('tuning-dialog'), selector = el('tuning-slot');
    const fmt = new Intl.NumberFormat('it-IT', {maximumFractionDigits:4});
    function updateLabels() {
        for (const field of tuningFields) {
            tuningForm.querySelector('output[for="' + field.id + '"]').value =
                fmt.format(field.valueAsNumber) + (field.id === 'pointerGain' ? '×' : '');
        }
        el('pointer-example').textContent = 'A un quarto della diagonale, il puntatore dà il ' +
            fmt.format(25 * el('pointerGain').valueAsNumber) + '% di forza.';
    }
    function fill(values) {
        for (const field of tuningFields) field.value = values[field.id];
        updateLabels();
    }
    function loadSlot() {
        const slot = tuningProfiles.slots[Number(selector.value)];
        el('tuning-name').value = slot.name;
        fill(slot.values);
        el('tuning-status').textContent = '';
    }
    el('open-tuning').addEventListener('click', () => {
        for (const [i,slot] of tuningProfiles.slots.entries()) selector.options[i].textContent = slot.name;
        selector.value = String(tuningProfiles.active);
        loadSlot();
        dialog.showModal();
    });
    selector.addEventListener('change', loadSlot);
    tuningForm.addEventListener('input', updateLabels);
    el('tuning-reset').addEventListener('click', () => fill(tuningValues()));
    el('tuning-cancel').addEventListener('click', () => dialog.close());
    tuningForm.addEventListener('submit', event => {
        event.preventDefault();
        const active = Number(selector.value);
        const slots = readProfiles().slots;
        const values = Object.fromEntries(tuningFields.map(field => [field.id, field.valueAsNumber]));
        slots[active] = {name:el('tuning-name').value.trim() || 'Personale ' + (active+1), values};
        const next = {active,slots};
        try { localStorage.setItem(tuningKey, JSON.stringify(next)); }
        catch {
            el('tuning-status').textContent = 'Il browser non ha salvato il profilo. Controlla che la memoria locale sia disponibile.';
            return;
        }
        tuningProfiles = next;
        shotTuning = values;
        dialog.close();
        onSave();
    });
}
