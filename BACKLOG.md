# Backlog — Income Estimator

## Context

Personal income estimator: track income types and individual income events (amount, date, frequency), distribute them across global distribution categories (by amount or percentage), and track where each amount was allocated.

Expensive decisions: individual recurrence (manual entry), multi-currency USD/ARS without conversion (currency fixed per income type, inherited by incomes), distribution by amount or percentage with residual balance in "Sin asignar", calendar periods (month/week) using the income date as reference.

## Backlog

- [x] 1. Define the project stack. *(Next.js 16 + MongoDB 8 + Docker)*
- [ ] 2a. As a user, I want to create, edit (title/description), and delete income types, to define my income sources. Requires: #1
- [ ] 2b. As a user, I want to add incomes (amount, date, and monthly/weekly frequency) to a type, edit them while they have no distributions, and delete them, so they are recorded with the currency inherited from the type. Requires: #2a
- [ ] 3. As a user, I want to manage distribution categories (create, edit, delete; pre-existing "Sin asignar"), so they are ready for distribution.
- [ ] 4. As a user, I want to distribute an income across categories by amount to see how much remains unassigned. Requires: #2b, #3
- [ ] 5. As a user, I want to distribute an income across categories by percentage so I don't have to calculate amounts by hand. Requires: #4
- [ ] 6. As a user, I want to see per category how much was allocated, filtering by month or week, to track my incomes. Requires: #4
