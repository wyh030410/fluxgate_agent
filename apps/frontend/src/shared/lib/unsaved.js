import { ref } from "vue";

/**
 * A dialog that is closed by accident (Escape, a click beside it) asks before typed text is lost.
 * `content` gives what the user can lose; what it is at `remember()` counts as untouched. `leave` closes the dialog.
 */
export function useUnsaved(content, leave) {
  const asking = ref(false);
  let untouched = JSON.stringify(content()),
    next = leave;
  return {
    asking,
    remember() {
      untouched = JSON.stringify(content());
      asking.value = false;
    },
    close(then = leave) {
      if (JSON.stringify(content()) === untouched) return then();
      next = then;
      asking.value = true;
    },
    keep() {
      asking.value = false;
    },
    discard() {
      asking.value = false;
      next();
    }
  };
}
