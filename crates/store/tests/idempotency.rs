//! Idempotent replay: a repeated identical command changes nothing.

mod common;

use common::{create_command, harness};

#[test]
fn identical_command_replays_without_side_effects() {
    let h = harness();

    let first = h
        .service
        .execute(&create_command("cmd-1", "Alpha"))
        .expect("first");
    let second = h
        .service
        .execute(&create_command("cmd-1", "Alpha"))
        .expect("replay");

    assert!(second.replayed, "second delivery must be a replay");
    assert_eq!(first.workflow_id, second.workflow_id);
    assert_eq!(first.event_id, second.event_id);
    assert_eq!(second.new_revision, Some(1));

    assert_eq!(h.store.count_workflows().unwrap(), 1, "no second workflow");
    assert_eq!(h.store.count_events().unwrap(), 1, "no second event");
}
