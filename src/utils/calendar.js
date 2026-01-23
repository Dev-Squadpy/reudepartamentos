export const generateGoogleCalendarUrl = (date, type) => {
    if (!date) return '#';

    try {
        // Normalize date if it comes as ISO string (e.g. 2026-01-24T00:00:00.000+00:00)
        const cleanDate = date.includes('T') ? date.split('T')[0] : date;

        // Parse date (YYYY-MM-DD)
        const [year, month, day] = cleanDate.split('-').map(Number);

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

export const downloadIcsFile = async (date, type) => {
    if (!date) {
        alert("Fecha no válida");
        return;
    }

    try {
        // Normalize date if it comes as ISO string
        const cleanDate = date.includes('T') ? date.split('T')[0] : date;

        const parts = cleanDate.split('-').map(Number);

        if (parts.length !== 3 || parts.some(isNaN)) {
            throw new Error(`Invalid Date Format: "${date}" (Expected YYYY-MM-DD)`);
        }

        const [year, month, day] = parts;

        // Meeting starts at 19:30
        const startDate = new Date(year, month - 1, day, 19, 30, 0);

        if (isNaN(startDate.getTime())) {
            throw new Error("Local Date construction failed");
        }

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

        // Modern Mobile Approach: Web Share API
        // This works best on Android/iOS to open the file directly in the system calendar app
        try {
            const file = new File([icsContent], `reunion-${date}.ics`, { type: 'text/calendar' });

            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: `Reunión ${type}`,
                    text: 'Añadir a calendario'
                });
                return; // Supported and executed
            }
        } catch (shareError) {
            console.log("Web Share API not supported or cancelled", shareError);
            // Continue to fallback
        }

        // Fallback for Desktop or browsers without Share API
        // Using standard anchor download which has better support than FileReader data:uri in new browsers
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `reunion-${date}.ics`);
        document.body.appendChild(link);
        link.click();

        // Cleanup
        setTimeout(() => {
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        }, 100);
    } catch (error) {
        console.error("Error generating calendar file:", error);
        alert(`Error técnico: ${error.message}. Por favor envía una captura de este mensaje.`);
    }
};
