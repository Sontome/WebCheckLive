
import { VNAFlightSearchRequest, FlightSearchData } from '../types/flight';

export const searchVietnamAirlinesFlights = async (searchData: FlightSearchData, directFlightsOnly: boolean = true) => {
  const requestData: VNAFlightSearchRequest = {
    dep0: searchData.departure,
    arr0: searchData.arrival,
    depdate0: searchData.departureDate,
    activedVia: "0",
    activedIDT: "ADT,VFR",
    adt: searchData.adults.toString(),
    chd: searchData.children.toString(),
    inf: searchData.infants.toString(),
    page: "1",
    sochieu: searchData.tripType,
    filterTimeSlideMin0: "5",
    filterTimeSlideMax0: "2355",
    filterTimeSlideMin1: "5",
    filterTimeSlideMax1: "2355",
    session_key: ""
  };

  if (searchData.tripType === 'RT' && searchData.returnDate) {
    requestData.depdate1 = searchData.returnDate;
  }

  try {
    const response = await fetch('https://thuhongtour.com/vna/check-ve-v2', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    console.log('=== VNA DEBUG UPDATED ===');
    console.log('Raw VNA response:', data);
    console.log('VNA status_code:', data.status_code);
    console.log('VNA body type:', typeof data.body);
    console.log('VNA body:', data.body);
    console.log('VNA flights count from API:', data.body ? data.body.length : 0);
    console.log('DirectFlightsOnly parameter:', directFlightsOnly);
    
    // Check if no flights found
    if (!data.body || data.body.length === 0) {
      console.log('VNA: No flights found, returning 404 status');
      return {
        status_code: 404,
        body: [],
        error: 'No flights found'
      };
    }
    
    // Return data with proper status code
    return {
      ...data,
      status_code: data.status_code || 200
    };
  } catch (error) {
    console.error('Error searching VNA flights:', error);
    throw error;
  }
};
