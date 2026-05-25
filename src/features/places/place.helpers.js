export function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function buildUniqueSlug(baseSlug, count) {
  if (count < 0) {
    return baseSlug;
  }

  return `${baseSlug}-${count + 1}`;
}
