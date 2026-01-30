const API_KEY='115ab76a708734f368156cfea2de04e6';
const ENDPOINT='https://api.openweathermap.org/data/2.5/weather';

const cityInput=document.getElementById('city');
const searchBtn=document.getElementById('searchBtn');
const statusE1=document.getElementById('status');

const resultSection=document.getElementById('result');
const cityNameE1=document.getElementById('cityName');
const descE1=document.getElementById('desc');
const tempE1=document.getElementById('temp');
const iconE1=document.getElementById('icon');
const humidityE1=document.getElementById('humidity') ;
const windE1=document.getElementById('wind');
const sunriseE1=document.getElementById('sunrise');
const sunsetE1=document.getElementById('sunset');
const localTimeE1=document.getElementById('localTime');

//helpers
function setStatus(msg,isError=false){
  statusE1.textContent=msg;
  statusE1.style.color=isError? '#ffbaba': '';
}

function showResult(){
  resultSection.classList.remove('hidden');
}

function hideResult(){
  resultSection.classList.add('hidden');
}

//format unix timestamp+timezone offset to local time string
function formatTime(tsSeconds,tzOffsetSeconds){
  //tsSeconds is in UTC,tzOffsetSeconds is offset from UTC in seconds
  const d=new Date((tsSeconds+tzOffsetSeconds)*1000);
  return d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
}

//format local time in city using timezone offset
function cityLocalTime(tzOffsetSeconds){
  const nowUtcSec=Math.floor(Date.now()/1000);
  return formatTime(nowUtcSec,tzOffsetSeconds);

}

//build icon URL from OpenWeatherMap
function iconUrl(iconCode){
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

//fetch weather for a city
async function fetchWeather(city){
  try{
    setStatus('Loading...');
    hideResult();
    const url = `${ENDPOINT}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    const res = await fetch(url);
    if(!res.ok){
      if(res.status===404) throw new Error('City not found');
      throw new Error(`Network error: ${res.status}`);
    }
    const data=await res.json();
    return data;
  }catch(err){
    throw err;
  }
}

function renderWeather(data){
  const {name,sys,weather,main,wind,timezone}=data;
  const w=weather && weather[0];

  cityNameE1.textContent=`${name},${sys && sys.country ? sys.country : ''}`;
  descE1.textContent=w ? (w.description || '').replace(/\b\w/g, s=>s.toUpperCase()):'';
  tempE1.textContent=main?Math.round(main.temp):'—';
  iconE1.src=w ? iconUrl(w.icon):'';
  iconE1.alt=w ? w.description:'weather';
  humidityE1.textContent=main ? main.humidity:'-';
  windE1.textContent=wind ? (wind.speed + 'm/s'):'-';
  sunriseE1.textContent=sys && sys.sunrise ? formatTime(sys.sunrise,timezone):'-';
  sunsetE1.textContent=sys && sys.sunset ? formatTime(sys.sunset,timezone):'-';
  localTimeE1.textContent=cityLocalTime(timezone);

  showResult();
  setStatus('Weather loaded.');

}

//main search
async function doSearch(){

  console.log("Button clicked");

  const q=cityInput.value.trim();

  console.log("City entered",q);

  if(!q){
    setStatus('Please enter a city.',true);
    return;
  }
  try{
    const data=await fetchWeather(q);

    console.log("Data found:",data);

    renderWeather(data);
  }catch(err){
    console.error("Search failed",err);
    setStatus(err.message || 'Failed to fetch weather.', true);
  }
}

searchBtn.addEventListener('click',doSearch);
cityInput.addEventListener('keydown',(e)=>{
  if(e.key==='Enter') doSearch();
});