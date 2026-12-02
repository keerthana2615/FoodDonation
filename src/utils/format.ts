export function formatRelativeExpiry(isoDate: string): string {
  const diffMs = new Date(isoDate).getTime() - Date.now();
  if (diffMs <= 0) {
    return 'Expired';
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h left`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m left`;
  }
  return `${minutes}m left`;
}

export function formatShortTimestamp(isoDate: string | null | undefined): string {
  if (!isoDate) return 'Pending';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Pending';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isExpiringSoon(isoDate: string): boolean {
  const diffHours = (new Date(isoDate).getTime() - Date.now()) / 3600000;
  return diffHours > 0 && diffHours <= 5;
}
