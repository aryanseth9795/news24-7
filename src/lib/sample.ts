import type { Story } from "./types";

type Sample = [hoursAgo: number, source: string, title: string, description: string, categories: string[]];

/**
 * Invented stories for working on the site without an API key. Outlets are
 * invented too, nothing links out, and the page labels them as samples.
 */
const SAMPLES: Sample[] = [
  [0.6, "Sample Courier", "{city} metro extension opens with free rides through Sunday", "The new stretch adds six stations. Officials at the Transport Authority expect it to ease traffic on the Ring Road.", ["top"]],
  [1.4, "Sample Times", "Free rides through Sunday as {city} metro extension opens", "Commuters queued before dawn for the first train. The Transport Authority said services will run every eight minutes.", ["top"]],
  [2.2, "Sample Observer", "Metro extension opens in {city}, free rides until Sunday", "Six stations join the network after two years of delays, according to the Transport Authority.", ["domestic"]],
  [2.9, "Sample Courier", "Police arrest three over online job scam targeting graduates", "Investigators from the Cyber Cell said the accused collected fees for posts that did not exist.", ["crime"]],
  [3.7, "Sample Post", "Dense fog delays morning flights at {city} airport", "Twelve departures were held for up to two hours. A warning remains in place for Saturday.", ["top"]],
  [4.5, "Sample Times", "Water supply to be cut in eight wards for pipeline repairs", "The Municipal Corporation asked residents to store water. Tankers will help the worst affected areas.", ["domestic"]],
  [5.1, "Sample Observer", "Court denies bail in warehouse fire negligence case", "The judge cited repeated safety violations. The blaze injured nine workers in November.", ["crime"]],
  [6.3, "Sample Courier", "Government hospital performs its hundredth free heart surgery", "Doctors at City General Hospital praised a donor scheme that has helped patients from nearby villages.", ["health"]],
  [7.8, "Sample Post", "Traffic police announce diversions for the weekend marathon", "Roads around the Old Fort will shut from 4 am. The Transport Authority will add early trains.", ["sports"]],
  [9.0, "Sample Times", "Student team wins national robotics award", "The five students built a low-cost arm for small workshops. Their college plans to support a second version.", ["education"]],
  [10.4, "Sample Observer", "Opposition members protest property tax rise at assembly", "The party said the increase hurt small shops. The minister defended the change.", ["politics"]],
  [11.6, "Sample Courier", "Air quality slips to severe as smog settles over {city}", "The AQI crossed 400 at two stations. Schools were told to cancel outdoor classes.", ["environment"]],
  [13.2, "Sample Post", "Restored stepwell reopens to visitors after four years", "Volunteers and the Heritage Trust cleaned the site by hand. Entry is free this month.", ["tourism"]],
  [14.0, "Sample Times", "Two injured as bus hits divider on the Ring Road", "Police said the driver lost control in fog. Traffic was delayed for an hour.", ["top"]],
  [15.5, "Sample Observer", "Startup to open a battery factory and hire 400 people", "The company said it will invest in a training centre. The first jobs open in March.", ["business"]],
  [17.1, "Sample Courier", "Home side wins Ranji match by an innings", "The spinners shared fourteen wickets. The coach called it the best performance of the season.", ["sports"]],
  [18.7, "Sample Post", "Municipal Corporation begins clearing drains before winter rain", "Crews will cover forty wards in two weeks. Residents had raised complaints about waterlogging.", ["domestic"]],
  [20.3, "Sample Times", "Winter food festival brings home cooks to the Old Fort", "The Heritage Trust invited eighty cooks. Organisers expect record crowds over the weekend.", ["food"]],
  [22.0, "Sample Courier", "University delays exam results after software failure", "Students said the portal had been down since Monday. The university promised a fix this week.", ["education"]],
  [23.4, "Sample Observer", "Cyber Cell warns shoppers about fake delivery messages", "Police recorded sixty complaints in a week. The messages threaten to cancel parcels.", ["technology"]],
  [26.2, "Sample Post", "Election officials publish draft voter list for {city}", "Residents have until January to correct errors, the officials said.", ["politics"]],
  [28.9, "Sample Times", "Dengue cases fall for the third week, health officials say", "City General Hospital has closed its extra ward. Officials credited cleaner drains.", ["health"]],
];

export function sampleStories(city: string, now: Date): Story[] {
  return SAMPLES.map(([hoursAgo, source, title, description, categories], i) => ({
    id: `sample-${i}`,
    title: title.replaceAll("{city}", city),
    description: description.replaceAll("{city}", city),
    link: null,
    image: null,
    source,
    publishedAt: new Date(now.getTime() - hoursAgo * 60 * 60 * 1000).toISOString(),
    categories,
  }));
}
