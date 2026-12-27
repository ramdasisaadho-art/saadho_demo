import { draftOf } from '#forms/draftOf.js';
import { initialPerson } from '#lib/person.js';

/** The person's details as they have written them so far: who has filled in one form of the page finds the next already
    filled. Begun with the country the reader's clock and language make likely. */
export const usePersonDraft = draftOf(initialPerson);
