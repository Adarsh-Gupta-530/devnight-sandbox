function groupBy(items, key) {
  if (!Array.isArray(items)) {
    return {};
  }
  const result = {};
  for (const item of items) {
    const groupKey = item[key];
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
  }
  return result;
}

module.exports = { groupBy };
