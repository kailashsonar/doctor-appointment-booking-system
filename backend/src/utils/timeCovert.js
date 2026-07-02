//convertToMinutes("01:30") returns 90
export function convertToMinutes(time){
    const [hours, minutes] = time.split(":").map(Number);

    return hours * 60 + minutes
}
//convertToTime(75) outputs "01:15"
export function convertToTime(minutes){
    const hr = Math.floor(minutes/60);
    const min = minutes % 60;

    return `${String(hr).padStart(2,"0")}:${String(min).padStart(2,"0")}` 
}