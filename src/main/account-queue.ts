/**
 * One queue for all account CLI work, across installations. The tools (and the server) migrate an old `invokeai.yaml`
 * and its backup, and two installations or directory aliases can name the same root, so overlapping runs could corrupt
 * them. A failing operation does not block the next one.
 */
let tail: Promise<void> = Promise.resolve();
let pending = 0;

export const runAccountWork = <T>(operation: () => Promise<T>): Promise<T> => {
  pending++;
  const run = tail.then(operation);
  tail = run
    .then(
      () => {},
      () => {}
    )
    .then(() => {
      pending--;
    });
  return run;
};

export const isAccountWorkPending = () => pending > 0;

/**
 * Resolves once the work queued so far has finished. Never rejects. Work queued afterwards is not awaited: it is
 * refused while the server is active, before any CLI runs.
 */
export const waitForAccountWork = async (): Promise<void> => {
  await tail;
};

let isServerActive = false;

/** While the server starts or runs, account work is refused: it must never overlap the server's config migration. */
export const setServerActive = (value: boolean) => {
  isServerActive = value;
};

export const getIsServerActive = () => isServerActive;
