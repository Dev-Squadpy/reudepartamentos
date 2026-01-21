export const generateGoogleCalendarUrl = (date, type) => {
    if (!date) return '#';

    try {
        // Parse date (YYYY-MM-DD)
        const [year, month, day] = date.split('-').map(Number);

        // Set time to 7:30 PM (19:30)
        const startDate = new Date(year, month - 1, day, 19, 30, 0);
        const endDate = new Date(year, month - 1, day, 21, 0, 0);

        // Format dates for Google Calendar (YYYYMMDDTHHmmSSZ)
        const formatTime = (d) => d.toISOString().replace(/-|:|\.\d\d\d/g, "");

        const params = new URLSearchParams({
            action: 'TEMPLATE',
            text: `Reunión ${type}`,
            dates: `${formatTime(startDate)}/${formatTime(endDate)}`,
            details: 'Reunión de departamento\n\nRecordatorio sugerido: 5:00 PM',
            location: 'Salón del Reino',
            sf: 'true',
            output: 'xml'
        });

        return `https://www.google.com/calendar/render?${params.toString()}`;
    } catch (e) {
        console.error("Error generating Google Calendar URL", e);
        return '#';
    }
};

export const downloadIcsFile = (date, type) => {
    if (!date) {
        alert("Fecha no válida");
        return;
    }

    try {
        const [year, month, day] = date.split('-').map(Number);

        // Meeting starts at 19:30
        const startDate = new Date(year, month - 1, day, 19, 30, 0);
        const endDate = new Date(year, month - 1, day, 21, 0, 0);

        // Alert at 5:00 PM (17:00) -> 2.5 hours before 19:30
        // TRIGGER:-PT2H30M

        const formatDate = (d) => d.toISOString().replace(/-|:|\.\d{3}/g, '');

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

        // Mobile compatibility check
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

        if (isMobile) {
            const reader = new FileReader();
            reader.onload = (e) => {
                window.location.href = e.target.result;
            };
            reader.readAsDataURL(blob);
        } else {
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `reunion-${date}.ics`);
            document.body.appendChild(link);
            link.click();
            setTimeout(() => {
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            }, 100);
        }
    } catch (error) {
        console.error("Error generating calendar file:", error);
        alert("Error al generar el archivo del calendario. Intente usar la opción de Google Calendar.");
    }
};
