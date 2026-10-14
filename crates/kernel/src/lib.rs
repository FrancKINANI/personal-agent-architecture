//! The kernel: policy, command validation and application services.
//!
//! The kernel owns truth and policy (constitution principle I). It validates a
//! typed command against the canonical contract, authorizes it against the owner
//! principal, and delegates persistence to a [`Store`] it does not trust for
//! policy.

pub mod service;
pub mod validation;

pub use service::{
    ApplicationService, CommandResult, CreateRequest, TransitionRequest, UpdateRequest,
};

pub use pad_domain as domain;

use pad_domain::{KernelError, MutationOutcome, Workflow};

/// Trusted persistence-adapter boundary owned and defined by the kernel.
///
/// Implementations are responsible for atomicity and idempotency, but never for
/// policy. The application composes an implementation; capability plugins do
/// not receive this interface or direct access to authoritative storage.
pub trait Store: Send + Sync {
    /// Apply or replay a `project.create` mutation.
    fn create_project(&self, req: CreateRequest) -> Result<MutationOutcome, KernelError>;

    /// Apply or replay a revision-guarded `project.update` mutation.
    fn update_project(&self, req: UpdateRequest) -> Result<MutationOutcome, KernelError>;

    /// Apply or replay a revision-guarded project status transition.
    fn transition_project(&self, req: TransitionRequest) -> Result<MutationOutcome, KernelError>;

    /// Read authoritative state for one owner's workflow.
    fn get_workflow(
        &self,
        owner_id: &str,
        workflow_id: &str,
    ) -> Result<Option<Workflow>, KernelError>;
}

/// Let a shared handle be used wherever a store is expected, so tests and the
/// composition root can keep a reference for inspection.
impl<T: Store + ?Sized> Store for std::sync::Arc<T> {
    fn create_project(&self, req: CreateRequest) -> Result<MutationOutcome, KernelError> {
        (**self).create_project(req)
    }

    fn update_project(&self, req: UpdateRequest) -> Result<MutationOutcome, KernelError> {
        (**self).update_project(req)
    }

    fn transition_project(&self, req: TransitionRequest) -> Result<MutationOutcome, KernelError> {
        (**self).transition_project(req)
    }

    fn get_workflow(
        &self,
        owner_id: &str,
        workflow_id: &str,
    ) -> Result<Option<Workflow>, KernelError> {
        (**self).get_workflow(owner_id, workflow_id)
    }
}
