import { locales, validateRegistry } from '../i18n/locales.mjs';

/**
 * Illustrations of the Dapu VS Code extension, one per tutorial step. Geometry is fixed in
 * code; translations only supply flat text, which is XML-escaped. No markup, links or files
 * are chosen by a translation.
 */
export const scenes = Object.freeze(['install', 'studio', 'goal', 'planning', 'review', 'learn']);

const fields = Object.freeze({
  common: ['windowTitle', 'container', 'studio', 'course', 'lesson', 'statusIdle'],
  install: ['alt', 'palette', 'command', 'other1', 'other2', 'dialogTitle', 'installButton', 'toast'],
  studio: ['alt', 'welcome1', 'welcome2', 'newCourse', 'tab', 'heading', 'subtitle', 'step1', 'step2', 'step3', 'step4', 'step5', 'cardTitle', 'cardHelp', 'chooseFolder'],
  goal: ['alt', 'cardTitle', 'goalText1', 'goalText2', 'assistant', 'claude', 'claudeDetail', 'codex', 'codexDetail', 'manual', 'manualDetail', 'dialogTitle', 'dialogLine1', 'dialogLine2', 'dialogLine3', 'cancel', 'send'],
  planning: ['alt', 'draft', 'draftStage', 'cardTitle', 'log1', 'log2', 'log3', 'log4', 'log5', 'cancel'],
  review: ['alt', 'tab', 'title', 'chipSteps', 'chipMoves', 'chipValid', 'chipWarnings', 'milestone1', 'milestone2', 'step1', 'step2', 'step3', 'step4', 'step5', 'detailTitle', 'why', 'whyText1', 'whyText2', 'moves', 'move1', 'move2', 'feedback', 'feedbackText', 'revise', 'build'],
  learn: ['alt', 'milestone1', 'milestone2', 'step1', 'step2', 'step3', 'move1', 'move2', 'tab', 'note', 'noteText', 'lessonTitle', 'lessonWhy1', 'lessonWhy2', 'prev', 'next', 'status'],
});

export function validateVscodeCopy(copy) {
  if (!copy || typeof copy !== 'object' || Array.isArray(copy)) throw new Error('VS Code artwork copy must be an object');
  const groups = Object.keys(fields);
  if (Object.keys(copy).length !== groups.length || groups.some(group => !Object.hasOwn(copy, group))) {
    throw new Error('VS Code artwork copy requires every registered group');
  }
  for (const group of groups) {
    const entry = copy[group];
    if (!entry || typeof entry !== 'object' || Object.keys(entry).length !== fields[group].length
      || fields[group].some(field => !Object.hasOwn(entry, field))) {
      throw new Error(`VS Code artwork group is incomplete: ${group}`);
    }
    for (const field of fields[group]) {
      const value = entry[field];
      const limit = field === 'alt' ? 400 : 120;
      if (typeof value !== 'string' || !value.trim() || value.length > limit || !value.isWellFormed()
        || /[\u0000-\u001f\u007f]|\{\{|\}\}/u.test(value)) {
        throw new Error(`Invalid VS Code artwork text: ${group}.${field}`);
      }
    }
  }
  return copy;
}

const xml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

const C = {
  frame: '#2B2B2B', title: '#181818', activity: '#181818', side: '#181818', editor: '#1F1F1F', tabs: '#181818', tabActive: '#1F1F1F',
  line: '#2B2B2B', text: '#CCCCCC', muted: '#9D9D9D', faint: '#6E7681', blue: '#0078D4', blueText: '#FFFFFF', select: '#04395E',
  hover: '#2A2D2E', widget: '#252526', input: '#313131', green: '#73C991', orange: '#D18616', added: '#2EA04326', addedLine: '#2EA043',
  removed: '#F8514926', callout: '#A63D31', calloutText: '#FFFFFF', wood: '#E2B66F',
};
const SANS = "-apple-system, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";
const MONO = "SFMono-Regular, Menlo, Consolas, 'PingFang SC', monospace";

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const text = (x, y, value, { size = 12, fill = C.text, weight = 400, anchor = 'start', mono = false, extra = '' } = {}) =>
  `<text x="${x}" y="${y}" font-family="${mono ? MONO : SANS}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${mono ? ' xml:space="preserve" style="white-space:pre"' : ''} ${extra}>${xml(value)}</text>`;
const callout = (x, y, n) => `<g><circle cx="${x}" cy="${y}" r="13" fill="${C.callout}" stroke="#FFFFFF" stroke-width="2"/>${text(x, y + 4.5, String(n), { size: 13, fill: C.calloutText, weight: 700, anchor: 'middle' })}</g>`;
const button = (x, y, w, label, primary = false) =>
  `${rect(x, y, w, 26, primary ? C.blue : C.input, 'rx="4"')}${text(x + w / 2, y + 17, label, { size: 12, fill: primary ? C.blueText : C.text, anchor: 'middle', weight: primary ? 600 : 400 })}`;
const check = (x, y, color = C.green) => `<path d="M${x} ${y}l3.5 3.5l7-7" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
const stone = (x, y, r, black, n) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${black ? '#11161C' : '#F4F6F8'}"/>${n ? text(x, y + r * 0.42, n, { size: r * 1.15, fill: black ? C.wood : '#1E2A36', weight: 700, anchor: 'middle' }) : ''}`;

/** The Dapu activity-bar mark: a tiny board with three numbered stones. */
const dapuIcon = (x, y, active) => {
  const color = active ? '#FFFFFF' : C.muted;
  return `<g>${rect(x, y, 22, 22, 'none', `rx="3" stroke="${color}" stroke-width="1.5"`)}<path d="M${x} ${y + 11}h22M${x + 11} ${y}v22" stroke="${color}" stroke-width="1"/>`
    + `<circle cx="${x + 5.5}" cy="${y + 16.5}" r="3.2" fill="${color}"/><circle cx="${x + 11}" cy="${y + 11}" r="3.2" fill="none" stroke="${color}" stroke-width="1.3"/><circle cx="${x + 16.5}" cy="${y + 5.5}" r="3.2" fill="${color}"/></g>`;
};

function frame(common, body, { side, sideTitle, status, activeDapu = true, tab, tabs = '' }) {
  const parts = [];
  parts.push(rect(0, 0, 960, 560, C.editor, `rx="10" stroke="${C.frame}"`));
  parts.push(`<path d="M10 0h940a10 10 0 0 1 10 10v24H0V10A10 10 0 0 1 10 0z" fill="${C.title}"/>`);
  parts.push(`<circle cx="18" cy="17" r="6" fill="#FF5F57"/><circle cx="38" cy="17" r="6" fill="#FEBC2E"/><circle cx="58" cy="17" r="6" fill="#28C840"/>`);
  parts.push(text(480, 21, common.windowTitle, { size: 12, fill: C.muted, anchor: 'middle' }));
  parts.push(rect(0, 34, 48, 502, C.activity));
  // Generic activity icons: files, search, source control.
  parts.push(`<path d="M15 50h12l6 6v16H15z" fill="none" stroke="${C.faint}" stroke-width="1.5"/>`);
  parts.push(`<circle cx="22" cy="98" r="6.5" fill="none" stroke="${C.faint}" stroke-width="1.5"/><path d="M27 103l6 6" stroke="${C.faint}" stroke-width="1.5"/>`);
  parts.push(`<circle cx="18" cy="136" r="3" fill="none" stroke="${C.faint}" stroke-width="1.5"/><circle cx="30" cy="146" r="3" fill="none" stroke="${C.faint}" stroke-width="1.5"/><path d="M18 139v12M21 146h6" stroke="${C.faint}" stroke-width="1.5"/>`);
  if (activeDapu) parts.push(rect(0, 168, 2, 34, '#FFFFFF'));
  parts.push(dapuIcon(13, 174, activeDapu));
  if (side !== undefined) {
    parts.push(rect(48, 34, 232, 502, C.side), `<path d="M280 34v502" stroke="${C.line}"/>`);
    parts.push(text(64, 56, sideTitle ?? common.container.toUpperCase(), { size: 11, fill: C.muted, weight: 600, extra: 'letter-spacing="0.6"' }));
    parts.push(side);
  }
  const editorX = side !== undefined ? 280 : 48;
  if (tab) {
    parts.push(rect(editorX, 34, 960 - editorX, 34, C.tabs), `<path d="M${editorX} 68H960" stroke="${C.line}"/>`);
    parts.push(rect(editorX, 34, 250, 34, C.tabActive), rect(editorX, 34, 250, 1.5, C.blue));
    parts.push(text(editorX + 16, 56, tab, { size: 12 }), tabs);
  }
  parts.push(body);
  parts.push(`<path d="M0 536h960v14a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10z" fill="${C.blue}"/>`);
  parts.push(text(14, 552, status ?? common.statusIdle, { size: 11, fill: C.blueText }));
  return parts.join('');
}

function sectionHeader(y, label, open = false) {
  const arrow = open ? `<path d="M58 ${y - 7}l4 4l4-4" fill="none" stroke="${C.text}" stroke-width="1.4"/>` : `<path d="M59 ${y - 9}l4 4l-4 4" fill="none" stroke="${C.text}" stroke-width="1.4"/>`;
  return `${rect(48, y - 16, 232, 22, C.side)}${arrow}${text(72, y, label.toUpperCase(), { size: 11, weight: 700, extra: 'letter-spacing="0.4"' })}`;
}

/** The extension icon in miniature: a wooden board with three numbered stones. */
const boardMark = (x, y, size = 32) => {
  const k = size / 32;
  return `<g transform="translate(${x} ${y}) scale(${k})">${rect(0, 0, 32, 32, C.wood, 'rx="7"')}`
    + `<path d="M7 7h18M7 16h18M7 25h18M7 7v18M16 7v18M25 7v18" stroke="#5C3D17" stroke-opacity="0.5" stroke-width="1"/>`
    + `${stone(7, 25, 4.2, true, '')}${stone(16, 16, 4.2, false, '')}${stone(25, 7, 4.2, true, '')}</g>`;
};

function wizardShell(steps, active, heading, subtitle, x = 280) {
  const parts = [];
  if (heading) {
    parts.push(boardMark(x + 28, 84));
    parts.push(text(x + 70, 100, heading, { size: 18, weight: 600 }));
    if (subtitle) parts.push(text(x + 70, 120, subtitle, { size: 12, fill: C.muted }));
  }
  steps.forEach((label, index) => {
    const y = 160 + index * 38;
    const n = index + 1;
    if (n === active) parts.push(rect(x + 28, y - 16, 150, 32, '#37373D', 'rx="5"'));
    const done = n < active;
    parts.push(`<circle cx="${x + 48}" cy="${y}" r="10" fill="${n === active ? C.blue : 'none'}" stroke="${n === active ? C.blue : done ? C.green : C.faint}" stroke-width="1.5"/>`);
    parts.push(done ? check(x + 43, y, C.green) : text(x + 48, y + 4, String(n), { size: 11, anchor: 'middle', fill: n === active ? '#FFFFFF' : C.faint }));
    parts.push(text(x + 66, y + 4, label, { size: 12.5, fill: n <= active ? C.text : C.muted }));
  });
  return parts.join('');
}

const wizardSteps = copy => [copy.step1, copy.step2, copy.step3, copy.step4, copy.step5];

const card = (x, y, w, h) => rect(x, y, w, h, C.widget, `rx="8" stroke="#333333"`);

function install(common, copy) {
  const side = [0, 1, 2, 3].map(i => `${rect(64, 74 + i * 46, 30, 30, '#2B2B2B', 'rx="5"')}${rect(104, 78 + i * 46, 120 - i * 14, 9, '#333333', 'rx="4"')}${rect(104, 94 + i * 46, 150, 7, '#2A2A2A', 'rx="3"')}`).join('');
  const body = [
    // Command palette
    rect(380, 48, 460, 132, C.widget, 'rx="8" stroke="#454545"'),
    rect(392, 60, 436, 28, C.input, 'rx="4" stroke="#0078D4"'),
    text(402, 79, `> ${copy.palette}`, { size: 13 }),
    rect(388, 96, 444, 26, C.select, 'rx="4"'),
    text(400, 114, copy.command, { size: 12.5, weight: 600 }),
    text(400, 142, copy.other1, { size: 12.5, fill: C.muted }),
    text(400, 166, copy.other2, { size: 12.5, fill: C.muted }),
    callout(852, 108, 1),
    // File dialog
    rect(420, 226, 380, 176, '#2D2D30', 'rx="10" stroke="#454545"'),
    text(440, 256, copy.dialogTitle, { size: 13, weight: 600 }),
    rect(440, 272, 340, 30, '#3A3D41', 'rx="4"'),
    stone(458, 287, 8, true, ''), text(474, 292, 'dapu-0.2.0.vsix', { size: 12.5, mono: true }),
    text(440, 326, 'dapu-0.1.0.vsix', { size: 12.5, fill: C.faint, mono: true }),
    button(680, 356, 100, copy.installButton, true),
    callout(800, 369, 2),
    // Toast
    rect(616, 456, 324, 56, C.widget, 'rx="6" stroke="#454545"'),
    `<circle cx="640" cy="484" r="9" fill="${C.blue}"/>`, text(640, 488.5, 'i', { size: 12, fill: '#FFFFFF', anchor: 'middle', weight: 700 }),
    text(658, 489, copy.toast, { size: 12.5 }),
    callout(928, 456, 3),
  ].join('');
  return frame(common, body, { side, sideTitle: 'EXTENSIONS', activeDapu: false });
}

function studio(common, copy) {
  const side = [
    sectionHeader(84, common.studio, true),
    text(64, 112, copy.welcome1, { size: 12, fill: C.muted }),
    text(64, 130, copy.welcome2, { size: 12, fill: C.muted }),
    button(64, 146, 200, copy.newCourse, true),
    callout(272, 159, 2),
    sectionHeader(206, common.course), sectionHeader(232, common.lesson),
  ].join('');
  const body = [
    wizardShell(wizardSteps(copy), 1, copy.heading, copy.subtitle),
    card(480, 140, 440, 230),
    text(504, 176, copy.cardTitle, { size: 16, weight: 600 }),
    text(504, 202, copy.cardHelp, { size: 12, fill: C.muted }),
    rect(504, 222, 392, 34, C.editor, 'rx="5" stroke="#3C3C3C"'),
    text(520, 244, '~/code/avatarforever', { size: 12.5, mono: true }),
    button(504, 276, 150, copy.chooseFolder, true),
    callout(666, 289, 3),
  ].join('');
  return frame(common, body, { side, tab: copy.tab }) + callout(46, 172, 1);
}

function goal(common, copy, all) {
  const side = [sectionHeader(84, common.studio, true), sectionHeader(110, common.course), sectionHeader(136, common.lesson)].join('');
  const shell = wizardShell(wizardSteps(all.studio), 4, '', '');
  const options = [[copy.claude, copy.claudeDetail, true, false], [copy.codex, copy.codexDetail, false, true], [copy.manual, copy.manualDetail, false, false]];
  const body = [
    card(480, 84, 450, 232),
    text(504, 114, copy.cardTitle, { size: 14, weight: 600 }),
    rect(504, 126, 402, 54, C.input, 'rx="4"'),
    text(516, 148, copy.goalText1, { size: 12 }), text(516, 167, copy.goalText2, { size: 12 }),
    callout(918, 153, 1),
    text(504, 208, copy.assistant, { size: 14, weight: 600 }),
    ...options.map(([name, detail, selected, disabled], index) => {
      const x = 504 + index * 136;
      return `<g opacity="${disabled ? 0.5 : 1}">${rect(x, 222, 126, 66, C.editor, `rx="6" stroke="${selected ? C.blue : '#3C3C3C'}" stroke-width="${selected ? 2 : 1}"`)}`
        + `${text(x + 12, 246, name, { size: 12.5, weight: 600 })}${text(x + 12, 268, detail, { size: 11, fill: C.muted })}</g>`;
    }),
    callout(630, 222, 2),
    // Consent dialog
    rect(474, 336, 462, 184, '#000000', 'rx="11" opacity="0.35"'),
    rect(470, 330, 462, 184, '#2D2D30', 'rx="10" stroke="#454545"'),
    `<path d="M490 357l10-17l10 17z" fill="#CCA700"/>`, text(500, 354, '!', { size: 11, fill: '#1F1F1F', anchor: 'middle', weight: 700 }),
    text(520, 356, copy.dialogTitle, { size: 13, weight: 600 }),
    text(490, 386, copy.dialogLine1, { size: 12, fill: C.muted }),
    text(490, 408, copy.dialogLine2, { size: 12, fill: C.muted }),
    text(490, 430, copy.dialogLine3, { size: 12, fill: C.muted }),
    button(682, 470, 90, copy.cancel), button(782, 470, 132, copy.send, true),
    callout(918, 470, 3),
  ].join('');
  return frame(common, shell + body, { side, tab: all.studio.tab });
}

function planning(common, copy) {
  const spinner = (x, y) => `<path d="M${x - 6} ${y} a6 6 0 1 1 6 6" fill="none" stroke="${C.blue}" stroke-width="1.8" stroke-linecap="round"/>`;
  const side = [
    sectionHeader(84, common.studio, true),
    rect(48, 96, 232, 24, '#37373D'), spinner(72, 108), text(88, 112, copy.draft, { size: 12.5 }), text(270, 112, copy.draftStage, { size: 11, fill: C.muted, anchor: 'end' }),
    sectionHeader(144, common.course), sectionHeader(170, common.lesson),
  ].join('');
  const logs = [copy.log1, copy.log2, copy.log3, copy.log4, copy.log5];
  const body = [
    card(330, 92, 590, 330),
    text(354, 126, copy.cardTitle, { size: 16, weight: 600 }),
    rect(354, 146, 542, 200, C.editor, 'rx="6" stroke="#3C3C3C"'),
    ...logs.map((line, index) => {
      const y = 176 + index * 34;
      const last = index === logs.length - 1;
      return (last ? spinner(376, y - 4) : check(370, y - 4)) + text(394, y, line, { size: 12.5, mono: true, fill: last ? C.text : C.muted });
    }),
    callout(908, 176, 1),
    button(354, 368, 96, copy.cancel),
    callout(462, 381, 2),
  ].join('');
  return frame(common, body, { side, tab: copy.cardTitle });
}

function review(common, copy) {
  const body = [
    boardMark(80, 78, 30),
    text(122, 99, copy.title, { size: 18, weight: 600 }),
    ...[copy.chipSteps, copy.chipMoves, copy.chipValid, copy.chipWarnings].map((label, index) => {
      const x = 80 + index * 150;
      const color = index === 2 ? C.green : index === 3 ? '#CCA700' : C.text;
      return `${rect(x, 120, 138, 24, C.widget, 'rx="12" stroke="#3C3C3C"')}${text(x + 69, 136, label, { size: 11.5, fill: color, anchor: 'middle' })}`;
    }),
    rect(80, 160, 34, 22, C.input, 'rx="11"'), text(97, 175, 'v1', { size: 11, anchor: 'middle' }),
    rect(120, 160, 34, 22, C.blue, 'rx="11"'), text(137, 175, 'v2', { size: 11, anchor: 'middle', fill: '#FFFFFF' }),
    // Outline
    rect(80, 194, 270, 228, C.editor, 'rx="8" stroke="#3C3C3C"'),
    text(94, 218, `M1  ${copy.milestone1}`, { size: 12.5, weight: 600 }),
    rect(88, 228, 254, 24, C.select, 'rx="4"'),
    text(100, 245, `S1.1  ${copy.step1}`, { size: 12 }),
    text(100, 271, `S1.2  ${copy.step2}`, { size: 12, fill: C.muted }),
    text(100, 295, `S1.3  ${copy.step3}`, { size: 12, fill: C.muted }),
    text(94, 324, `M2  ${copy.milestone2}`, { size: 12.5, weight: 600 }),
    text(100, 350, `S2.1  ${copy.step4}`, { size: 12, fill: C.muted }),
    text(100, 376, `S2.2  ${copy.step5}`, { size: 12, fill: C.muted }),
    `<path d="M330 366l6 11h-12z" fill="#CCA700"/>`,
    callout(352, 238, 1),
    // Detail
    rect(364, 194, 516, 228, C.editor, 'rx="8" stroke="#3C3C3C"'),
    text(382, 222, copy.detailTitle, { size: 15, weight: 600 }),
    text(382, 248, copy.why.toUpperCase(), { size: 10.5, fill: C.muted, weight: 600 }),
    text(382, 268, copy.whyText1, { size: 12 }), text(382, 286, copy.whyText2, { size: 12 }),
    text(382, 314, copy.moves.toUpperCase(), { size: 10.5, fill: C.muted, weight: 600 }),
    rect(382, 324, 480, 38, C.widget, 'rx="5"'), text(394, 341, `1  ${copy.move1}`, { size: 12, fill: C.text }),
    text(394, 355, 'add util.py · valid_num_frames + imports', { size: 10.5, mono: true, fill: C.muted }),
    rect(382, 368, 480, 38, C.widget, 'rx="5"'), text(394, 385, `2  ${copy.move2}`, { size: 12 }),
    text(394, 399, 'add util.py · resolve_output_path', { size: 10.5, mono: true, fill: C.muted }),
    // Composer
    text(80, 448, copy.feedback, { size: 12, fill: C.muted }),
    rect(80, 456, 520, 30, C.input, 'rx="4"'), text(92, 476, copy.feedbackText, { size: 12 }),
    button(612, 458, 140, copy.revise), button(764, 458, 116, copy.build, true),
    callout(682, 446, 2), callout(892, 471, 3),
  ].join('');
  return frame(common, body, { tab: copy.tab });
}

function learn(common, copy) {
  const icon = (x, y, state) => state === 'done' ? check(x - 5, y, C.green)
    : state === 'current' ? `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${C.orange}" stroke-width="1.6"/><path d="M${x - 2} ${y - 3}l4.5 3l-4.5 3z" fill="${C.orange}"/>`
    : `<circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="${C.faint}" stroke-width="1.4"/>`;
  const row = (indent, y, label, state, selected = false) =>
    `${selected ? rect(48, y - 15, 232, 22, C.select) : ''}${icon(64 + indent, y - 4, state)}${text(78 + indent, y, label, { size: 12, fill: state === 'todo' ? C.muted : C.text })}`;
  const side = [
    sectionHeader(84, common.course, true),
    row(0, 108, `M1  ${copy.milestone1}`, 'current'),
    row(14, 132, `S1.1  ${copy.step1}`, 'done'),
    row(14, 156, `S1.2  ${copy.step2}`, 'current'),
    row(28, 180, `① ${copy.move1}`, 'done'),
    row(28, 204, `② ${copy.move2}`, 'current', true),
    row(14, 228, `S1.3  ${copy.step3}`, 'todo'),
    row(0, 252, `M2  ${copy.milestone2}`, 'todo'),
    callout(268, 194, 1),
    sectionHeader(290, common.lesson, true),
    ...[0, 1, 2].map(i => `<circle cx="${70 + i * 14}" cy="${312}" r="4.5" fill="${i < 2 ? C.green : C.orange}"/>`),
    ...[3, 4, 5, 6].map(i => `<circle cx="${70 + i * 14}" cy="${312}" r="4" fill="none" stroke="${C.faint}"/>`),
    text(64, 342, copy.lessonTitle, { size: 14, weight: 600 }),
    text(64, 366, copy.lessonWhy1, { size: 11.5, fill: C.muted }),
    text(64, 384, copy.lessonWhy2, { size: 11.5, fill: C.muted }),
    button(64, 404, 90, copy.prev), button(164, 404, 100, copy.next, true),
    callout(268, 404, 3),
  ].join('');
  const code = [
    ['def optional_int(value: str) -> int | None:', 'ctx'], ['    if value.lower() in {"none", "null", ""}:', 'ctx'], ['        return None', 'ctx'], ['    return int(value)', 'ctx'],
    ['', 'ctx'], ['def resolve_output_path(args) -> Path:', 'add'], ['    if args.output_path is not None:', 'add'], ['        output_path = args.output_path', 'add'],
    ['    else:', 'add'], ['        history = args.ar_history_chunk_count', 'add'], ['        output_path = args.output_dir / name', 'add'], ['    return output_path', 'add'],
  ];
  const lines = code.map(([source, kind], index) => {
    const y = 98 + index * 20;
    const old = kind !== 'add' && index < 4;
    const left = old ? text(330, y, source.length > 37 ? source.slice(0, 36) + '…' : source, { size: 11.5, mono: true, fill: C.muted })
      + text(316, y, String(index + 1), { size: 10.5, mono: true, fill: C.faint, anchor: 'end' }) : '';
    return `${kind === 'add' ? rect(612, y - 14, 348, 20, C.added) + rect(612, y - 14, 3, 20, C.addedLine) : ''}${left}`
      + `${text(644, y, String(index + 1), { size: 10.5, mono: true, fill: C.faint, anchor: 'end' })}`
      + `${text(656, y, source.length > 36 ? source.slice(0, 35) + '…' : source, { size: 11.5, mono: true, fill: C.text })}`;
  }).join('');
  const body = [
    `<path d="M610 68v468" stroke="${C.line}"/>`,
    lines,
    // Author annotation thread
    rect(632, 356, 312, 86, C.widget, 'rx="6" stroke="#3C3C3C"'),
    rect(632, 356, 3, 86, C.blue),
    text(648, 380, copy.note, { size: 12, weight: 700 }),
    text(648, 404, copy.noteText, { size: 12 }),
    text(648, 428, 'dapu 8e5d234f…', { size: 10.5, mono: true, fill: C.faint }),
    callout(944, 356, 2),
  ].join('');
  return frame(common, body, { side, tab: copy.tab, status: copy.status });
}

const builders = { install, studio, goal, planning, review, learn };

export function renderVscodeScene(scene, copy) {
  if (!scenes.includes(scene)) throw new Error('Unknown VS Code scene');
  validateVscodeCopy(copy);
  const content = builders[scene](copy.common, copy[scene], copy);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 560" width="960" height="560" role="img" aria-labelledby="t">`
    + `<title id="t">${xml(copy[scene].alt)}</title>${content}</svg>`;
  if (/<script\b|<foreignObject\b|\bon\w+=|(?:href|src)=/i.test(svg)) throw new Error('VS Code scene produced active markup');
  return svg;
}

export function vscodeRoutes(entries = locales) {
  validateRegistry(entries);
  return entries.flatMap(({ code }) => scenes.map(scene => ({ locale: code, scene, filename: `vscode-${scene}.${code}.svg` })));
}
