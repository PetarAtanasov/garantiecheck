// Limits for the agent, kept in one place (see CLAUDE.md).
// They keep cost and waiting time predictable.

/** Maximum number of tool calls Claude may make in one check. */
export const MAX_TOOL_CALLS = 8;

/** Maximum number of follow-up question rounds per case. */
export const MAX_RUECKFRAGE_RUNDEN = 3;

/** The demo is public: at most this many cases can be stored in total. */
export const MAX_FAELLE = 20;
