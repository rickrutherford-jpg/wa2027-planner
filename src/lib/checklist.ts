export type ChecklistItem = {
  id: string;
  title: string;
  explanation: string;
};

export const CHECKLIST: ChecklistItem[] = [
  {
    id: "accelerate",
    title: "Accelerate income or Roth conversions in 2027",
    explanation:
      "2027 is the last year before Washington’s 9.9% tax on income over $1 million begins. Recognizing income or converting to a Roth in 2027 can capture that last year with no Washington individual income tax, subject to federal tax and your cash needs.",
  },
  {
    id: "exit",
    title: "Time a business exit or major liquidity event",
    explanation:
      "Model a 2027 close against a 2028 or later close, including installment exposure. Long-term capital gains follow Washington’s separate capital-gains rules, so the millionaires’ tax is only one piece of an exit model.",
  },
  {
    id: "entity",
    title: "Review entity structure and 2028 pass-through mechanics",
    explanation:
      "Evaluate the S corporation or partnership setup, reasonable officer compensation, and whether an elective entity-level tax could matter once the 2028 rules apply. The election is annual and fact-specific.",
  },
  {
    id: "sourcing",
    title: "Clean up WA-source vs. non-WA-source income",
    explanation:
      "Review revenue sourcing, multi-state apportionment, and nexus before 2028. Residents generally allocate all income to Washington; nonresidents are taxed on Washington-source income, with the $1 million deduction prorated.",
  },
  {
    id: "residency",
    title: "Document residency facts early",
    explanation:
      "If a move is under consideration, establish clean domicile records, day counts, and ties well ahead of audit scrutiny. A change of residence is a facts-and-records exercise, not a mailing-address change.",
  },
  {
    id: "stay-move",
    title: "Run a real Stay-vs-Move model, including PR Act 60",
    explanation:
      "Compare net after-tax outcomes side by side before making lifestyle or business decisions. Puerto Rico Act 60 can matter only with bona fide residency and a qualifying decree; it is not an automatic substitute for Washington tax.",
  },
];

export function checklistByIds(ids: string[]): ChecklistItem[] {
  const wanted = new Set(ids);
  return CHECKLIST.filter((item) => wanted.has(item.id));
}
