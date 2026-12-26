/**
 * The ATLAS data comes from outside and is published without anybody reading it first, so its shape is
 * checked before it is written: codes become addresses and file names, and links are shown to readers.
 */
const CODE = /^(?:AML\.)?(?:TA|T|M|CS)\d{4}(?:\.\d{3})?$/;
const LINK = /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#]|$)/i;
const CODE_FIELDS = new Set(['tacticId', 'parentTechniqueId', 'caseStudyId']);

/** Every problem found, as text; an empty list means that the data can be written. */
export const atlasProblems = ({ tactics, techniques }) => {
  const problems = [];
  const walk = (value, at) => {
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${at}[${i}]`));
    } else if (value && typeof value === 'object') {
      for (const [key, v] of Object.entries(value)) {
        const here = `${at}.${key}`;
        if ((key === 'id' || CODE_FIELDS.has(key)) && !CODE.test(String(v))) problems.push(`${here} is not an ATLAS code: ${String(v).slice(0, 80)}`);
        else if (key === 'url' && !LINK.test(String(v))) problems.push(`${here} is not an https link: ${String(v).slice(0, 80)}`);
        else walk(v, here);
      }
    }
  };
  walk(tactics, 'tactics');
  walk(techniques, 'techniques');
  if (tactics.length < 10 || techniques.length < 150) problems.push(`Only ${tactics.length} tactics and ${techniques.length} techniques: the file looks incomplete`);
  return problems;
};

/** The published file may only name another version next to it, never a path elsewhere. */
export const isVersionPointer = (text) => /^(?:v6\/)?[A-Za-z0-9][A-Za-z0-9.-]*\.yaml$/.test(text) && !text.includes('..');
