const round1 = (n) => Math.round(n * 10) / 10;

export function serializeIdea(row) {
  const total = row.life_total_hours;
  const remaining = row.status === "dead" ? 0 : Math.max(0, row.life_remaining_hours);

  return {
    id: row.id,
    title: row.title,
    body: row.body,
    status: row.status,
    lifeTotalHours: round1(total),
    lifeRemainingHours: round1(remaining),
    lifePercent: total > 0 ? Math.max(0, Math.min(100, (remaining / total) * 100)) : 0,
    waterCount: row.water_count,
    compostUsed: row.compost_used,
    compostYield: row.compost_yield,
    plantedAt: row.planted_at,
    diedAt: row.died_at,
    wateredByMe: Boolean(row.watered_by_me),
    planter: {
      id: row.user_id,
      name: row.planter_name,
      avatarHue: row.planter_hue,
    },
  };
}

export function serializeNote(row) {
  return {
    id: row.id,
    body: row.body,
    createdAt: row.created_at,
    author: {
      id: row.author_id,
      name: row.author_name,
      avatarHue: row.author_hue,
    },
  };
}
