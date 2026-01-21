export const generateGoogleCalendarUrl = (date, type) => {
    // Parse date (YYYY-MM-DD)
    const [year, month, day] = date.split('-').map(Number);

    // Set time to 7:30 PM (19:30)
    const startDate = new Date(year, month - 1, day, 19, 30, 0);
    const endDate = new Date(year, month - 1, day, 21, 0, 0);

    const title = encodeURIComponent(`Reunión ${type}`);
    const details = encodeURIComponent('Reunión de departamento');
    const location = encodeURIComponent('Salón del Reino');

    // Format dates for Google Calendar (YYYYMMDDTHHmmSSZ)
    // Note: We Use local time by not converting to UTC for simplicity in constructing the string
    // But Google Calendar URL expects UTC if 'Z' is used, or local time if ctz is specified.

    const formatTime = (d) => {
        return d.toISOString().replace(/-|:|\.\d\d\d/g, "");
    };

    const start = formatTime(startDate);
    const end = formatTime(endDate);

    return `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}&sf=true&output=xml`;
};

export const downloadIcsFile = (date, type) => {
    const [year, month, day] = date.split('-').map(Number);

    // Meeting starts at 19:30
    const startDate = new Date(year, month - 1, day, 19, 30, 0);
    const endDate = new Date(year, month - 1, day, 21, 0, 0);

    // Alert at 5:00 PM (17:00) -> 2.5 hours before 19:30
    // TRIGGER:-PT2H30M

    const formatDate = (date) => {
        return date.toISOString().replace(/-|:|\.\d{3}/g, '');
    };

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//DepartamentosReu//EN
BEGIN:VEVENT
UID:${Date.now()}@departamentosreu.com
DTSTAMP:${formatDate(new Date())}
DTSTART:${formatDate(startDate)}
DTEND:${formatDate(endDate)}
SUMMARY:Reunión ${type}
DESCRIPTION:Reunión de departamento
LOCATION:Salón del Reino
BEGIN:VALARM
TRIGGER:-PT2H30M
DESCRIPTION:Recordatorio de Reunión (5:00 PM)
ACTION:DISPLAY
END:VALARM
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `reunion-${date}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
