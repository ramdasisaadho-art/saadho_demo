/** The id of a role's form, by which closeForm() finds it: <FormButton id={formIdOf(role.key)} … /> */
export const formIdOf = (key) => `${key}-form`;

/** Closes a role's form, if it lies open over the role, as Android's own Back closes a dialog. id: the form's. Returns whether it did. */
export function closeForm(id) {
  const form = document.getElementById(id);
  if (!form?.open) return false;
  form.dispatchEvent(new Event('cancel', { cancelable: true }));
  return true;
}
