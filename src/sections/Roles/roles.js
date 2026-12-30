import { getCollection, getEntry } from 'astro:content';
import { z } from 'astro/zod';
import { formNamed } from '#forms/formNamed.js';
import { photoFramed } from '#lib/images.js';
import { idsIn } from '#lib/leadsTo.js';
import { toLines } from '#lib/readSection.js';
import { rolesOf } from './rolesOf.js';

/** The open roles, each a file in content/roles. Here are only their title and a line; their small words are in content/site/roles.yaml. */
export const roles = {
  name: 'Roles',
  designs: {
    // A wall of cards with photographs among them; the one that is pressed grows as wide as the wall
    wall: {},
  },
  attrs: {
    // The application for a role: a form of the kind "apply" in content/forms
    form: z.string(),
  },
  async read({ opening }, { form }, page) {
    const files = await getCollection('roles');
    // While the site runs, a file may be saved with a mistake in it (lib/talks/loaders.js, onPage)
    const wrong = files.find(({ data }) => data.mistake);
    if (wrong) throw new Error(`can't be shown until this is mended. ${wrong.data.mistake}`);
    const all = rolesOf(files.map(({ id, data }) => ({ key: id, ...data })));
    checkKeys(all, idsIn((await getEntry('pages', page.id)).body));
    const { where, instead, ...words } = (await getEntry('rolesPage', 'roles')).data;
    const application = await formNamed(form);
    if (application.kind !== 'apply') throw new Error(`has form="${form}", which is no application: its kind is "${application.kind}", and here it is "apply"`);
    return { intro: toLines(opening), roles: all, words, places: await placesOf(where), instead: await photoFramed(instead), form: application };
  },
};

/** A role's key is its address on the page, #kitchen-seva. */
function checkKeys(all, ids) {
  for (const { key } of all) {
    const file = `the role content/roles/${key}.yaml`;
    if (!/^[a-z][a-z0-9-]*$/.test(key)) throw new Error(`has ${file}, whose name is its address: small letters, digits and dashes, like kitchen-seva.yaml`);
    if (ids.includes(key)) throw new Error(`has ${file}, and the page has a section with id="${key}" already. Give the file another name`);
  }
}

const placesOf = async (where) =>
  Object.fromEntries(
    await Promise.all(
      Object.entries(where).map(async ([key, { name, among, beside }]) => [key, { name, among: await Promise.all(among.map(photoFramed)), beside: await photoFramed(beside) }]),
    ),
  );
