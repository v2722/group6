function subjectToJson(row) {
  return { id: row.id, name: row.name, icon: row.icon, color: row.color, health: row.health };
}

function goalToJson(row) {
  return {
    id: row.id,
    subjectId: row.subject_id,
    title: row.title,
    description: row.description || '',
    dueDate: row.due_date ? String(row.due_date).slice(0, 10) : '',
    priority: row.priority,
    estimatedMinutes: row.estimated_minutes,
    status: row.status,
    done: !!row.done,
  };
}

function sessionToJson(row) {
  return {
    id: row.id,
    subjectId: row.subject_id,
    duration: row.duration,
    date: String(row.date).slice(0, 10),
    note: row.note || '',
  };
}

module.exports = { subjectToJson, goalToJson, sessionToJson };
