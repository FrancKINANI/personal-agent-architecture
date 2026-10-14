//! Task creation is proposed by default and shares workflow revision control.

mod common;

use common::{create_command, get_command, harness};
use pad_domain::{KernelCommand, KernelError, TaskStatus};
use serde_json::{Value, json};

fn add_task_command(
    command_id: &str,
    principal_id: &str,
    workflow_id: &str,
    expected_revision: i64,
    input: Value,
    source_refs: Vec<String>,
) -> KernelCommand {
    serde_json::from_value(json!({
        "command_version": "1.0",
        "command_id": command_id,
        "request_id": format!("req-{command_id}"),
        "principal_id": principal_id,
        "operation": "task.add",
        "workflow_id": workflow_id,
        "expected_revision": expected_revision,
        "input": input,
        "source_refs": source_refs,
        "trace_id": format!("trace-{command_id}")
    }))
    .expect("valid task.add command")
}

#[test]
fn creates_proposed_task_and_replays_without_side_effects() {
    let h = harness();
    let created = h
        .service
        .execute(&create_command("cmd-workflow", "Alpha"))
        .expect("create workflow");
    let workflow_id = created.workflow_id.expect("workflow id");
    let event_id = created.event_id.expect("create event");
    let command = add_task_command(
        "cmd-task",
        "owner-0001",
        &workflow_id,
        1,
        json!({
            "title": "Prepare reconciliation",
            "description": "Collect the required account mappings.",
            "priority": "high",
            "dependency_ids": [],
            "due_at": "2026-12-01T12:00:00Z"
        }),
        vec![event_id],
    );

    let first = h.service.execute(&command).expect("add task");
    let task = first.task.clone().expect("task result");
    assert_eq!(task.status, TaskStatus::Proposed);
    assert_eq!(task.revision, 1);
    assert_eq!(task.priority, pad_domain::TaskPriority::High);
    assert_eq!(first.new_revision, Some(2));
    assert!(!first.replayed);
    assert_eq!(h.store.count_tasks().unwrap(), 1);
    assert_eq!(h.store.count_events().unwrap(), 2);

    let read = h
        .service
        .execute(&get_command("cmd-get-workflow", "owner-0001", &workflow_id))
        .expect("read workflow after adding task");
    let state = read.state.expect("workflow state");
    assert_eq!(state.tasks.len(), 1);
    assert_eq!(
        serde_json::to_value(&state.tasks[0]).unwrap(),
        serde_json::to_value(&task).unwrap()
    );
    pad_kernel::validation::validate_instance(&serde_json::to_value(state).unwrap())
        .expect("rendered workflow matches the canonical contract");

    let replay = h.service.execute(&command).expect("replay task.add");
    assert!(replay.replayed);
    assert_eq!(replay.task.expect("replayed task"), task);
    assert_eq!(replay.event_id, first.event_id);
    assert_eq!(h.store.count_tasks().unwrap(), 1);
    assert_eq!(h.store.count_events().unwrap(), 2);

    let conflict = h
        .service
        .execute(&add_task_command(
            "cmd-task",
            "owner-0001",
            &workflow_id,
            1,
            json!({
                "title": "Changed title",
                "priority": "high",
                "dependency_ids": [],
                "due_at": "2026-12-01T12:00:00Z"
            }),
            vec![task.source_refs[0].clone()],
        ))
        .expect_err("same command ID with changed content");
    assert!(matches!(conflict, KernelError::IdempotencyConflict));
    assert_eq!(h.store.count_tasks().unwrap(), 1);
    assert_eq!(h.store.count_events().unwrap(), 2);
}

#[test]
fn rejects_stale_revision_and_cross_workflow_dependencies() {
    let h = harness();
    let first = h
        .service
        .execute(&create_command("cmd-first", "First"))
        .expect("create first");
    let first_id = first.workflow_id.expect("first workflow id");
    let task = h
        .service
        .execute(&add_task_command(
            "cmd-task",
            "owner-0001",
            &first_id,
            1,
            json!({"title": "Task one", "priority": "normal", "dependency_ids": []}),
            vec![],
        ))
        .expect("add task");
    let task_id = task.task.expect("task").task_id;

    let stale = h
        .service
        .execute(&add_task_command(
            "cmd-stale",
            "owner-0001",
            &first_id,
            1,
            json!({"title": "Stale", "priority": "low", "dependency_ids": []}),
            vec![],
        ))
        .expect_err("stale aggregate revision");
    assert!(matches!(stale, KernelError::RevisionConflict));

    let second = h
        .service
        .execute(&create_command("cmd-second", "Second"))
        .expect("create second");
    let second_id = second.workflow_id.expect("second workflow id");
    let cross_workflow = h
        .service
        .execute(&add_task_command(
            "cmd-cross",
            "owner-0001",
            &second_id,
            1,
            json!({
                "title": "Invalid dependency",
                "priority": "normal",
                "dependency_ids": [task_id]
            }),
            vec![],
        ))
        .expect_err("cross-workflow dependency");
    assert!(matches!(
        cross_workflow,
        KernelError::DependencyUnavailable(_)
    ));
    assert_eq!(h.store.count_tasks().unwrap(), 1);
}

#[test]
fn task_add_is_scoped_to_the_authenticated_owner_identifier() {
    let h = harness();
    let created = h
        .service
        .execute(&create_command("cmd-workflow", "Alpha"))
        .expect("create workflow");
    let workflow_id = created.workflow_id.expect("workflow id");

    let err = h
        .service
        .execute(&add_task_command(
            "cmd-other-owner",
            "owner-0002",
            &workflow_id,
            1,
            json!({"title": "Unauthorized", "priority": "normal", "dependency_ids": []}),
            vec![],
        ))
        .expect_err("another owner cannot add tasks");
    assert!(matches!(err, KernelError::NotFound));
    assert_eq!(h.store.count_tasks().unwrap(), 0);
    assert_eq!(h.store.count_events().unwrap(), 1);
}

#[test]
fn task_source_references_must_resolve_in_the_same_workflow() {
    let h = harness();
    let created = h
        .service
        .execute(&create_command("cmd-workflow", "Alpha"))
        .expect("create workflow");
    let workflow_id = created.workflow_id.expect("workflow id");

    let err = h
        .service
        .execute(&add_task_command(
            "cmd-unresolved-source",
            "owner-0001",
            &workflow_id,
            1,
            json!({"title": "Task", "priority": "normal", "dependency_ids": []}),
            vec!["evt-missing".into()],
        ))
        .expect_err("unresolved source");
    assert!(matches!(err, KernelError::DependencyUnavailable(_)));
    assert_eq!(h.store.count_tasks().unwrap(), 0);
    assert_eq!(h.store.count_events().unwrap(), 1);
}
