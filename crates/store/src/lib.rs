//! Persistence implementations for the kernel.
//!
//! The crate implements the kernel's [`pad_kernel::Store`] trait. It owns
//! atomicity and idempotency, never policy.

pub mod sqlite;

pub use sqlite::SqliteStore;
