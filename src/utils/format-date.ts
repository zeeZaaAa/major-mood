export const formatDate = (dateString: string): string => {
    const now = new Date();
    const postDate = new Date(dateString);
    
    const diffInSeconds = Math.floor((now.getTime() - postDate.getTime()) / 1000);

    if (diffInSeconds < 5) {
        return 'just now';
    }

    const minutes = Math.floor(diffInSeconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (minutes < 60) {
        return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
    }
    
    if (hours < 24) {
        return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    }
    
    if (days < 7) {
        return `${days} ${days === 1 ? 'day' : 'days'}`;
    }
    
    if (weeks < 4) {
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
    }
    
    if (months < 12) {
        return `${months} ${months === 1 ? 'month' : 'months'}`;
    }
    
    return `${years} ${years === 1 ? 'year' : 'years'}`;
};