# Supabase Database Architecture

This directory contains the database schema and migrations for the MVP of the Golden Grab Mobile Game.

## Table Purposes

1. **`users`**: Stores unique user identities, primarily linked to their unique phone number.
2. **`campaigns`**: Manages the timeframe and active status of different promotional events (e.g., "Summer Event 2026").
3. **`prizes`**: Defines the rewards available within a specific campaign, tracking stock limits and win probabilities.
4. **`game_results`**: An immutable ledger of when a user played the game, what campaign they participated in, and which prize they won.

## Relationships

- **Campaigns to Prizes (1:N)**: A campaign has many prizes. If a campaign is deleted, its prizes are `CASCADED` (deleted as well).
- **Users to Game Results (1:1)**: Enforced via a `UNIQUE` constraint on `game_results.user_id`. A user can only ever play and win once in a lifetime. Deleting a user `CASCADES` to delete their result.
- **Campaigns to Game Results (1:N)**: A result belongs to a campaign. Deleting a campaign `CASCADES` to delete its game results.
- **Prizes to Game Results (1:N)**: A result links to the specific prize won. This relationship is set to `RESTRICT` on delete, meaning you cannot delete a prize if a user has already won it, preserving historical integrity.

## Migration Order

Migrations are stored in the `migrations/` folder and must be executed in timestamp/prefix order:
1. `20260723_initial_schema.sql` - Bootstraps the core MVP tables (`users`, `campaigns`, `prizes`, `game_results`), foreign keys, and indexes.

*(TODO: Supabase CLI will automatically manage generating and applying subsequent migrations in order).*
