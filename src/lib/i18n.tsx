"use client";

// Every piece of text on every screen comes from this file, so switching language changes the whole app.
// The choice is kept on the phone and applies to every page until the user switches back.
//
// TODO(translation): the Luganda below was written without a native speaker. Have a native Luganda speaker
// review it before release (see docs/translation.md). Add a language by copying `lg` and adding it to LANGUAGES.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const en = {
  // Shared
  home: "Home", signOut: "Sign out", send: "Send", cancel: "Cancel", save: "Save", saving: "Saving…", confirm: "Confirm",
  remove: "Remove", clear: "Clear", edit: "Edit", pleaseWait: "Please wait…", actionFailed: "Action failed.", loadingMap: "Loading map…",
  directions: "Directions ↗", getDirections: "Get directions ↗", unconfirmed: "unconfirmed", unconfirmedParen: " (unconfirmed)",
  noStationsLoaded: "No stations loaded yet.", switchLanguage: "Change language", cameraFailed: "Could not open the camera.",
  messageNotSent: "Message not sent.", police: "Police", you: "You", noStation: "No station",
  district: "District", subcounty: "Subcounty", parish: "Parish", category: "Category", status: "Status", reason: "Reason",
  allDistricts: "All districts", allSubcounties: "All subcounties", allParishes: "All parishes", allCategories: "All categories", allStatuses: "All statuses",
  hiddenParen: " (hidden)", footerTagline: "Keeping Ourselves and Our Communities Safe",

  // Home: quick report
  report: "Report", emergency: "Emergency? Call 999 / 112", photo: "Photo", video: "Video", gallery: "Choose from gallery",
  skip: "Skip", back: "Back", stepOf: "Step {n} of 3", readAloud: "Read aloud", attachmentN: "Attachment {n}", removeAttachmentN: "Remove attachment {n}",
  whatHappened: "What happened?", seeMore: "See more", seeLess: "See less",
  describe: "Tell us what happened", voice: "Record voice note", stopRecording: "Stop recording", voiceReady: "Voice note recorded", reRecord: "Record again",
  typeHere: "Or type here", gpsOk: "Location captured", gpsFailed: "Location unavailable", gpsWaiting: "Finding your location…",
  chooseStation: "Choose nearest station if GPS fails",
  shareIdentity: "Share my name and phone with police", shareIdentityHint: "Otherwise you stay anonymous. Replies still reach",
  unsupportedWarn: "Choose a picture and record or type what happened. Without them your report will be marked Unsupported.",
  waiting: "Waiting to send", sendReport: "Send report", sendFailed: "Could not send", micUnavailable: "Microphone permission is unavailable.",
  anonNote: "Your name is never needed. This app does not replace emergency services.",
  submitted: "Report received", writeCodeDown: "Write this code down to follow up your report.", track: "Track a report",
  findStation: "Find a police station", myAccount: "My account", officerSignIn: "Officer Sign In",

  // Track page
  trackNoCode: "Open the link from your receipt or add ?code=YOUR-CODE to this page.", followUpTitle: "Report follow-up",
  noKey: "This device has no saved follow-up key for {code}. Open the original device or enter the tracking key below.",
  tokenLabel: "Secret follow-up token", unlock: "Unlock report", loadingReport: "Loading report…", notFound: "Report not found or key invalid",
  trackingCode: "Tracking code", locationPending: "Location pending", progress: "Progress", messages: "Messages", policeReply: "Police reply",
  attachmentPrivate: "Attachment available to authorised viewers", addDetailsPh: "Add details or a message (optional)",
  addPhoto: "Add photo", fromGallery: "From gallery", sendUpdate: "Send update", updateFailed: "Could not send update.",

  // Report status
  status_received: "New", status_seen: "Acknowledged", status_assigned: "Assigned", status_en_route: "Dispatched",
  status_closed: "Closed", status_duplicate: "Duplicate", status_false: "Unfounded",

  // Citizen account
  loadingAccount: "Loading your account…", staffAccount: "This is a staff account.", openPolicePortal: "Open the police portal",
  reportIncident: "Report an incident", hello: "Hello, {name}", newReply1: "1 new police reply.", newRepliesN: "{n} new police replies.",
  repliesAppear: "Your reports and police replies appear here.", myReports: "My reports", myDetails: "My details", loadingReports: "Loading reports…",
  noReportsYet: "No reports yet. Reports you send while signed in, or sent earlier from this phone, appear here.", nNew: "{n} new",
  sharedOnReport: "You shared your name and phone with police on this report.", anonOnReport: "Police see this report as anonymous.",
  noMessagesYet: "No messages yet.", attachmentSent: "Attachment sent", reportClosed: "This report is closed. For a new incident, send a new report.",
  messagePolice: "Message the police", detailsSaved: "Details saved.", couldNotSave: "Could not save.",
  detailsHint: "Police only see these when you tick “Share my name and phone” on a report.", name: "Name", phone: "Phone", saveDetails: "Save details",

  // Stations
  stationType_headquarters: "Headquarters", stationType_regional_hq: "Regional HQ", stationType_district_hq: "District HQ",
  stationType_station: "Station", stationType_post: "Post", stationType_community_policing_point: "Community point",
  geoUnavailable: "Location is not available on this device.", yourLocation: "your location", geoFailed: "Could not get your location. Type a place name instead.",
  stationsIntro: "Type a station, district, subcounty or parish. In an emergency call 999 or 112.", stationsPh: "e.g. Bugolobi, Kamuli, Central Police",
  noMatch: "No matching place or station.", nearMe: "Near me", stationsLegend: "📍 Confirmed station · faded 📍 from OpenStreetMap, not yet confirmed by police administrators.",
  loadingStations: "Loading stations…", searchHintBefore: "Search for a place or tap", searchHintAfter: "to list the closest stations with directions.",
  nearestTo: "Nearest to {place}", youAreHere: "You are here", kmAway: "{km} km away", osmUnconfirmed: "Location from OpenStreetMap, not yet confirmed",
  mapNearest: "Map and nearest stations", blueDot: "Blue dot: reported location.", dirIncident: "Directions to the incident", routeToScene: "Route to scene",

  // Install
  installDialog: "Install COMPOLI", installTitle: "Add COMPOLI to your home screen",
  installIos: "In Safari, tap the Share button ⬆️, then “Add to Home Screen”.", installAndroid: "Open the browser menu ⋮, then tap “Install app” or “Add to Home screen”.",
  notNow: "Not now", downloadApp: "Download the COMPOLI app", getApp: "Get app",

  // Sign-in pages
  signIn: "Sign in", createAccount: "Create account", citizenAccountLink: "Citizen Account", adminSignIn: "Admin Sign In", otherSignIn: "Other sign-in pages",
  heading_citizen: "My account", intro_citizen: "You do not need an account to report a crime. With an account you can follow all your reports and read police replies on any device.",
  heading_police: "Authorised personnel only", intro_police: "Police officers sign in here. All access is logged.",
  heading_admin: "Administration", intro_admin: "Commanders and system administrators sign in here to manage personnel and stations.",
  authTitle_citizen: "Citizen account", authIntro_citizen: "Sign in or create an account to follow your reports and receive police replies.",
  authFooter_citizen: "You stay anonymous to police unless you choose to share your name and phone on a report.",
  authWrong_citizen: "This is a police or administrator account. Use the staff sign-in page.",
  authTitle_police: "Officer Sign In", authIntro_police: "Sign in with the account issued to you by your administrator.",
  authFooter_police: "Police accounts are created by an administrator. If you have not received one, contact your station commander.",
  authWrong_police: "This account is not authorised for police operations.",
  authTitle_admin: "Admin Sign In", authIntro_admin: "For commanders and system administrators. All access is logged.",
  authFooter_admin: "Administrator access is granted by a super-admin only.", authWrong_admin: "This account does not have administrator access.",
  profileSetupFailed: "Your sign-in is active. We could not finish setting up your profile yet; please retry shortly.",
  enterName: "Enter your name (at least 2 characters).", passwordTooShort: "Use a password with at least 8 characters.",
  accountCreatedOpening: "Account created. Opening your dashboard…", signedInOpening: "Signed in. Opening your dashboard…",
  signUpFailed: "Could not create the account. The email may already be registered.", wrongPassword: "Email or password is incorrect.",
  checkingSignIn: "Checking your sign-in status…", signedInAs: "Signed in as", openingDashboard: "Opening your dashboard…", continue: "Continue",
  accountDisabled: "This account has been disabled.", fullName: "Full name", enterNamePh: "Enter your name", email: "Email address", password: "Password",
  passwordPh: "At least 8 characters", authSetupTitle: "Authentication setup required",
  authSetupText: "Connect a Convex deployment and set NEXT_PUBLIC_CONVEX_URL before sign-in and registration can be used. No account data is being stored by this preview.",
  portalCitizen: "Citizen", portalCitizenText: "Follow your reports and read police replies. No account is needed to report a crime.",
  portalOfficer: "Officer", portalOfficerText: "Incident feed and dashboard. Accounts are issued by your administrator.",
  portalAdmin: "Administrator", portalAdminText: "Personnel, police accounts and stations.",

  // Change password
  passwordsDontMatch: "The new passwords do not match.", passwordChanged: "Password changed.", passwordChangeFailed: "Could not change password.",
  setOwnPassword: "Set your own password", changePassword: "Change password",
  oneTimeIntro: "You signed in with a one-time password from your administrator. Choose your own before continuing.",
  oneTimePassword: "One-time password", currentPassword: "Current password", newPassword: "New password (at least 10 characters)",
  repeatPassword: "Repeat new password", savePassword: "Save password",

  // Police frame
  verifying: "Verifying credentials…", slowVerify: "This is taking longer than usual. Check your connection.", retry: "Retry", signInAgain: "Sign in again",
  redirecting: "Redirecting to sign in…", policeOperations: "Police Operations", navIncidents: "Incidents", navDashboard: "Dashboard",
  navAdmin: "Administration", policeSections: "Police sections",
  role_citizen: "Citizen", role_officer: "Officer", role_admin: "Commander / Admin", role_super_admin: "Super-admin",

  // Time and priority
  timeMin: "{m} min", timeHour: "{h} h {m} min", timeDay: "{d} d {h} h",
  priority_p1: "P1 · Immediate (30 min)", priority_p2: "P2 · Urgent (2 h)", priority_p3: "P3 · Routine (24 h)", priority_p4: "P4 · Low (72 h)",
  firstResponseAfter: "First response after {took} (target {target})", responseOverdue: "Response overdue by {t}", responseDue: "Response due in {t}",

  // Police incident feed
  outcome_close: "Close with outcome", outcome_duplicate: "Close as duplicate", outcome_false: "Reject as unfounded",
  "Resolved on scene": "Resolved on scene", "Suspect arrested": "Suspect arrested", "Referred to CID": "Referred to CID",
  "Referred to another agency": "Referred to another agency", "No offence disclosed": "No offence disclosed",
  "Complainant could not be reached": "Complainant could not be reached", "Duplicate of an existing incident": "Duplicate of an existing incident",
  "Malicious or prank report": "Malicious or prank report", "Unrelated content": "Unrelated content", "No incident found at location": "No incident found at location",
  incidents1: "1 incident", incidentsN: "{n} incidents", filtered: " · filtered", filters: "Filters", apply: "Apply",
  loadingIncidents: "Loading incidents…", noIncidentsView: "No incidents in this view", newIncidentsAuto: "New incidents appear here automatically.",
  receivedAgo: "Received {ago} ago · {date}", reporterDescription: "Reporter's description", locationNotDetermined: "Location not determined",
  gps: "GPS", notProvided: "not provided", openInMaps: "Open in maps", assigned: "Assigned:", unassigned: "Unassigned", citizenRef: "Citizen ref.",
  reporter: "Reporter:", sharedByReporter: "(shared by reporter)", anonymous: "Anonymous", evidence: "Evidence", noEvidence: "No photo or video evidence submitted.",
  evidencePhoto: "Evidence photograph", voiceStatement: "Voice statement", statementsN: "Statements and correspondence ({n})",
  reporterAnon: "Reporter (anonymous)", attachmentLink: "attachment", occurrenceLogN: "Occurrence log ({n})",
  acknowledge: "Acknowledge", takeOwnership: "Take ownership", dispatch: "Dispatch", priority: "Priority", closeDots: "Close…", duplicateDots: "Duplicate…", unfoundedDots: "Unfounded…",
  selectReason: "Select a reason (required)", remarksPh: "Additional remarks for the record (optional)",
  recordedUnderName: "This action is recorded in the occurrence log under your name and badge number.", outcomeLabel: "Outcome:",
  messageToReporter: "Message to reporter", messageToReporterPh: "Message to reporter (identity is never shown)",
  unsupported: "Unsupported", noIncidentType: "no incident type selected", noDescription: "no voice or text description",

  // Dashboard
  loadingStats: "Loading statistics…", tileReceived: "Incidents received", tileOpen: "Open", tileOverdue: "Overdue (no response)", tileP1Open: "P1 open",
  tileMedianResponse: "Median first response", tileMedianClose: "Median time to close", tileClosed: "Closed", tileRejected: "Duplicate / unfounded",
  opsDashboard: "Operations dashboard", dashScope: "{scope} · last {n} days · updates live", period: "Period",
  last7: "Last 7 days", last30: "Last 30 days", last90: "Last 90 days", last365: "Last 12 months",
  capped: "Showing the most recent 2,000 incidents in this period.", summary: "Summary", needsAttention: "Needs attention",
  byStation: "Performance by station", station: "Station", colOpen: "Open", colOverdue: "Overdue", colClosed: "Closed", colTotal: "Total",
  colMedianResponse: "Median response", noIncidentsPeriod: "No incidents in this period.", byCategory: "Incidents by category",
  hotspots: "Hotspots (top 10 locations)", overdueNote: "Overdue = open incidents with no police response within the priority target (P1 30 min, P2 2 h, P3 24 h, P4 72 h).",

  // Administration
  adminOnly: "Administrator access only.", personnelAdmin: "Personnel administration",
  personnelIntro: "Roles, stations, badge numbers, case handover and account status. Every change is audit-logged.",
  show: "Show", policePersonnel: "Police personnel", allAccounts: "All accounts",
  passwordNote: "Passwords are never stored in readable form and cannot be viewed. When an officer leaves, hand over their open cases and disable the account; their record stays under their name.",
  loadingPersonnel: "Loading personnel…", nOpen: "{n} open", active: "Active", disabled: "Disabled",
  policeStations: "Police stations", stationsReviewIntro: "{n} unconfirmed. Unconfirmed stations already appear on the map, faded and marked “unconfirmed”. Check the name and location, then verify.",
  allDistrictsN: "All districts ({n})", searchStation: "Search station name", verified: "Verified", unconfirmedN: "Unconfirmed ({n})",
  viewOnMap: "view on map", verify: "Verify", unverify: "Unverify", delete: "Delete", deleteConfirm: "Delete {name}?",
  stationVerified: "Station verified.", stationUnverified: "Station unverified.", stationDeleted: "Station deleted.",
  noVerifiedMatch: "No verified stations match.", noUnconfirmedMatch: "No unconfirmed stations match.", previous: "← Previous", next: "Next →",
  pageRange: "{from}–{to} of {total} · page {page}/{pages}", nStationsVerified: "{n} stations verified.", nStationsUnverified: "{n} stations unverified.",
  verifyAllN: "Verify all {n} on this page", unverifyAllN: "Unverify all {n} on this page",
  role: "Role", roleUpdated: "Role updated.", accountDisabledMsg: "Account disabled.", accountReenabled: "Account re-enabled.",
  disableAccount: "Disable account", reenableAccount: "Re-enable account",
  passwordReset: "New one-time password issued. The officer has been signed out everywhere.", resetPassword: "Reset password",
  badgeNumber: "Badge number", stationBadgeSaved: "Station and badge saved.", loadingRecord: "Loading service record…",
  openCasesN: "Open cases held ({n})", noOpenCases: "No open cases.", handOverCases: "Hand over cases",
  handoverIntro: "Moves all {n} open case(s) to another officer. Each case records the handover in its occurrence log; the reporter's tracking code keeps working.",
  receivingOfficer: "Receiving officer (required)", reasonRequired: "Reason (required)", remarksAuthority: "Remarks / authority reference (optional)",
  alsoDisable: "Also disable this account", handOverDots: "Hand over…", handoverConfirm: "Confirm: move {n} case(s) from {from} to {to}?",
  handoverConfirmDisable: "Confirm: move {n} case(s) from {from} to {to} and disable the account?", confirmHandover: "Confirm handover",
  handoverRecorded: "Handover recorded.", closedCasesN: "Closed cases ({n})", noClosedCases: "No closed cases.",
  activityN: "Activity record (last {n})", noActions: "No recorded actions.",
  "Officer relieved of duty": "Officer relieved of duty", "Officer transferred": "Officer transferred", "Officer on leave": "Officer on leave",
  "Officer suspended pending inquiry": "Officer suspended pending inquiry", "Workload redistribution": "Workload redistribution",
  colReference: "Reference", colPriority: "Pri.", colCategory: "Category", colStatus: "Status", colLocation: "Location", colReceived: "Received",
  oneTimeTitle: "One-time sign-in details — shown only once", emailLabel: "Email:", passwordLabel: "Password:",
  oneTimeHint: "Give these to the officer in person, not by public message. They sign in at /police/login and must set their own password straight away.",
  copy: "Copy", done: "Done", createAccountFailed: "Could not create the account.", addStaff: "Add police officer or administrator",
  emailSignIn: "Email (used to sign in)", badgePh: "Badge / force number", stationOptional: "Station (optional)", creating: "Creating…",
  group_environment: "Environmental", group_general: "Other crime", categorySaveFailed: "Could not save the category.", movedX: "Moved {name}.",
  hiddenTag: " · hidden", addedTag: " · added", moveUp: "Move {name} up", moveDown: "Move {name} down",
  incidentCategories: "Incident categories",
  categoriesIntro: "The pictures citizens tap on “What happened?”. “Shown first” appear straight away; the rest are under “See more”. Every change is audit-logged.",
  addCategory: "Add category", categoryUpdated: "Category updated.", categoryAdded: "Category added.", editX: "Edit “{name}”", newCategory: "New category",
  picture: "Picture", categoryNamePh: "Name citizens see, e.g. Charcoal burning", emojiPh: "Emoji, e.g. 🌳🔥", quickEmoji: "Quick emoji picks",
  emojiHint: "Use one or two pictures that someone who cannot read would recognise. Newer emoji may show as empty boxes on older phones.",
  group: "Group", environmentalCrime: "Environmental crime", startingPriority: "Starting priority", placement: "Placement",
  shownFirst: "Shown first", underSeeMore: "Under “See more”", visibleToCitizens: "Visible to citizens", otherAlwaysVisible: " (Other is always visible)",
  categoryReset: "Category reset to the original.", resetToOriginal: "Reset to original",
  categoryNameNote: "The name is saved as typed and shown in every language. Built-in categories also have a Luganda name.",
};

export type Dict = Record<keyof typeof en, string>;
export type TKey = keyof typeof en;

const lg: Dict = {
  home: "Awaka", signOut: "Fuluma", send: "Weereza", cancel: "Sazaamu", save: "Tereka", saving: "Kiterekebwa…", confirm: "Kakasa",
  remove: "Ggyamu", clear: "Ggyawo byonna", edit: "Kyusa", pleaseWait: "Linda katono…", actionFailed: "Tekisobose.", loadingMap: "Maapu ejja…",
  directions: "Ekkubo ↗", getDirections: "Laba ekkubo ↗", unconfirmed: "tekakasiddwa", unconfirmedParen: " (tekakasiddwa)",
  noStationsLoaded: "Tewannabaawo poliisi ziraga.", switchLanguage: "Kyusa olulimi", cameraFailed: "Kkamera tesobodde kuggulwa.",
  messageNotSent: "Obubaka tebugenze.", police: "Poliisi", you: "Ggwe", noStation: "Tewali poliisi",
  district: "Disitulikiti", subcounty: "Ggombolola", parish: "Muluka", category: "Ekika", status: "Embeera", reason: "Ensonga",
  allDistricts: "Disitulikiti zonna", allSubcounties: "Ggombolola zonna", allParishes: "Emiruka gyonna", allCategories: "Ebika byonna", allStatuses: "Embeera zonna",
  hiddenParen: " (kikwekeddwa)", footerTagline: "Okwekuuma n'okukuuma ebitundu byaffe nga biri mirembe",

  report: "Loopa", emergency: "Kya bwangu? Kuba 999 / 112", photo: "Ekifaananyi", video: "Vidiyo", gallery: "Londa mu bifaananyi ebiriwo",
  skip: "Buuka", back: "Ddayo", stepOf: "Omutendera {n} ku 3", readAloud: "Soma mu ddoboozi", attachmentN: "Ekiweereddwako {n}", removeAttachmentN: "Ggyamu ekiweereddwako {n}",
  whatHappened: "Kiki ekibaddewo?", seeMore: "Laba ebirala", seeLess: "Laba bitono",
  describe: "Tubuulire ekibaddewo", voice: "Kwata obubaka bw'eddoboozi", stopRecording: "Lekera awo okukwata", voiceReady: "Eddoboozi likwatiddwa", reRecord: "Kwata nate",
  typeHere: "Oba wandiika wano", gpsOk: "Ekifo kifunise", gpsFailed: "Ekifo tekifunise", gpsWaiting: "Tunoonya w'oli…",
  chooseStation: "Londa poliisi ekuli okumpi GPS bw'egaana",
  shareIdentity: "Laga poliisi erinnya lyange n'essimu yange", shareIdentityHint: "Bw'otakikola, osigala nga tomanyiddwa. Okuddamu kukutuukako mu",
  unsupportedWarn: "Londa ekifaananyi era kwata eddoboozi oba wandiika ekibaddewo. Awatali ebyo, alipoota yo ejja kuwandiikibwako nti terina bujulizi.",
  waiting: "Erindirira okugenda", sendReport: "Weereza alipoota", sendFailed: "Tekisobose kuweereza", micUnavailable: "Tewali lukusa kukozesa maikulofooni.",
  anonNote: "Erinnya lyo teryetaagisa. App eno tedda mu kifo ky'okukuba essimu ey'obwangu.",
  submitted: "Alipoota efuniddwa", writeCodeDown: "Wandiika ennamba eno okusobola okugoberera alipoota yo.", track: "Goberera alipoota",
  findStation: "Noonya poliisi", myAccount: "Akawunti yange", officerSignIn: "Abasirikale: Yingira",

  trackNoCode: "Ggulawo link eri ku lisiiti yo oba yongera ?code=ENNAMBA-YO ku mukutu guno.", followUpTitle: "Okugoberera alipoota",
  noKey: "Essimu eno terina kisumuluzo kya {code}. Kozesa essimu gye wakozesa okuloopa oba wandiika ekisumuluzo wansi.",
  tokenLabel: "Ekisumuluzo eky'ekyama", unlock: "Ggulawo alipoota", loadingReport: "Alipoota ejja…", notFound: "Alipoota tefunise oba ekisumuluzo si kituufu",
  trackingCode: "Ennamba y'alipoota", locationPending: "Ekifo kikyanoonyezebwa", progress: "Ebikoleddwa", messages: "Obubaka", policeReply: "Poliisi eddamu",
  attachmentPrivate: "Ekiweereddwako kirabibwa abakkirizibwa bokka", addDetailsPh: "Yongerako ebirala oba obubaka (si kya buwaze)",
  addPhoto: "Yongerako ekifaananyi", fromGallery: "Okuva mu bifaananyi", sendUpdate: "Weereza obubaka", updateFailed: "Obubaka tebusobodde kugenda.",

  status_received: "Kipya", status_seen: "Kirabiddwa", status_assigned: "Kiweereddwa omusirikale", status_en_route: "Poliisi eri mu kkubo",
  status_closed: "Kiggaddwa", status_duplicate: "Kiddiŋŋana", status_false: "Si kituufu",

  loadingAccount: "Akawunti yo ejja…", staffAccount: "Eno akawunti ya bakozi ba poliisi.", openPolicePortal: "Ggulawo omukutu gwa poliisi",
  reportIncident: "Loopa ekibaddewo", hello: "Gyebale, {name}", newReply1: "Poliisi ekuddiddemu omulundi 1 omupya.", newRepliesN: "Poliisi ekuddiddemu emirundi {n} emipya.",
  repliesAppear: "Alipoota zo n'okuddamu kwa poliisi bilabikira wano.", myReports: "Alipoota zange", myDetails: "Ebikwata ku nze", loadingReports: "Alipoota zijja…",
  noReportsYet: "Tewannabaawo alipoota. Alipoota z'oweereza ng'oyingidde, oba ze wasooka okuweereza ku ssimu eno, zirabikira wano.", nNew: "{n} empya",
  sharedOnReport: "Ku alipoota eno walaga poliisi erinnya lyo n'essimu yo.", anonOnReport: "Poliisi tekumanyi ku alipoota eno.",
  noMessagesYet: "Tewannabaawo bubaka.", attachmentSent: "Ekiweereddwako kigenze", reportClosed: "Alipoota eno eggaddwa. Ku kintu ekipya, weereza alipoota empya.",
  messagePolice: "Wandiikira poliisi", detailsSaved: "Bitereddwa.", couldNotSave: "Tekisobose kutereka.",
  detailsHint: "Poliisi ebiraba bwokka bw'olonda “Laga poliisi erinnya lyange n'essimu yange” ku alipoota.", name: "Erinnya", phone: "Essimu", saveDetails: "Tereka",

  stationType_headquarters: "Ekitebe ekikulu", stationType_regional_hq: "Ekitebe ky'ekitundu", stationType_district_hq: "Ekitebe kya disitulikiti",
  stationType_station: "Poliisi", stationType_post: "Poliisi entono", stationType_community_policing_point: "Poliisi y'ekitundu",
  geoUnavailable: "Ekifo tekisobola kufunibwa ku ssimu eno.", yourLocation: "w'oli", geoFailed: "Tetusobodde kufuna w'oli. Wandiika erinnya ly'ekifo.",
  stationsIntro: "Wandiika erinnya lya poliisi, disitulikiti, ggombolola oba muluka. Mu bwangu kuba 999 oba 112.", stationsPh: "okugeza Bugolobi, Kamuli, Central Police",
  noMatch: "Tewali kifo oba poliisi efaananako.", nearMe: "Okumpi nange", stationsLegend: "📍 Poliisi ekakasiddwa · 📍 enzirugavu eva ku OpenStreetMap, tennakakasibwa bakulu ba poliisi.",
  loadingStations: "Poliisi zijja…", searchHintBefore: "Noonya ekifo oba nyiga", searchHintAfter: "okulaba poliisi ezikuli okumpi n'ekkubo.",
  nearestTo: "Ezisinga okumpi ne {place}", youAreHere: "Ggwe oli wano", kmAway: "km {km} okuva wano", osmUnconfirmed: "Ekifo kiva ku OpenStreetMap, tekinnakakasibwa",
  mapNearest: "Maapu ne poliisi eziri okumpi", blueDot: "Akatonnyeze akabbulu: ekifo ekiloopeddwa.", dirIncident: "Ekkubo okutuuka we kyabadde", routeToScene: "Ekkubo okutuukayo",

  installDialog: "Teeka COMPOLI", installTitle: "Teeka COMPOLI ku ssimu yo",
  installIos: "Mu Safari, nyiga Share ⬆️, oluvannyuma “Add to Home Screen”.", installAndroid: "Ggulawo menu ya browser ⋮, oluvannyuma nyiga “Install app” oba “Add to Home screen”.",
  notNow: "Si kati", downloadApp: "Wanula app ya COMPOLI", getApp: "Funa app",

  signIn: "Yingira", createAccount: "Ggulawo akawunti", citizenAccountLink: "Akawunti y'omutuuze", adminSignIn: "Abakulu: Yingira", otherSignIn: "Emikutu emirala egy'okuyingira",
  heading_citizen: "Akawunti yange", intro_citizen: "Teweetaaga kawunti okuloopa omusango. Ng'olina akawunti, osobola okugoberera alipoota zo zonna n'okusoma okuddamu kwa poliisi ku ssimu yonna.",
  heading_police: "Abakkirizibwa bokka", intro_police: "Abasirikale ba poliisi bayingirira wano. Buli muntu ayingira awandiikibwa.",
  heading_admin: "Abakulu", intro_admin: "Abaduumizi n'abakulira enkola bayingirira wano okuddukanya abakozi ne poliisi.",
  authTitle_citizen: "Akawunti y'omutuuze", authIntro_citizen: "Yingira oba ggulawo akawunti okugoberera alipoota zo n'okufuna okuddamu kwa poliisi.",
  authFooter_citizen: "Poliisi tekumanya okuggyako ng'olonze okugiraga erinnya lyo n'essimu yo ku alipoota.",
  authWrong_citizen: "Eno akawunti ya poliisi oba ya mukulu. Kozesa omukutu gw'abakozi okuyingira.",
  authTitle_police: "Abasirikale: Yingira", authIntro_police: "Yingira n'akawunti gye wafuna okuva ku mukulu wo.",
  authFooter_police: "Akawunti za poliisi zikolebwa abakulu. Bw'oba tonnagifuna, tuukirira omuduumizi wa poliisi yo.",
  authWrong_police: "Akawunti eno tekkirizibwa ku mirimu gya poliisi.",
  authTitle_admin: "Abakulu: Yingira", authIntro_admin: "Ya baduumizi n'abakulira enkola. Buli muntu ayingira awandiikibwa.",
  authFooter_admin: "Olukusa lw'abakulu luweebwa super-admin yekka.", authWrong_admin: "Akawunti eno terina lukusa lwa bakulu.",
  profileSetupFailed: "Oyingidde. Tetunnamaliriza kuteekateeka kawunti yo; gezaako nate mu kaseera katono.",
  enterName: "Wandiika erinnya lyo (ennukuta waakiri 2).", passwordTooShort: "Kozesa ekigambo eky'ekyama eky'ennukuta waakiri 8.",
  accountCreatedOpening: "Akawunti eggiddwawo. Tugguddawo dashboard yo…", signedInOpening: "Oyingidde. Tugguddawo dashboard yo…",
  signUpFailed: "Akawunti tesobodde kuggulwawo. Email eyinza okuba nga yakozesebwa dda.", wrongPassword: "Email oba ekigambo eky'ekyama si kituufu.",
  checkingSignIn: "Tukebera oba oyingidde…", signedInAs: "Oyingidde nga", openingDashboard: "Tugguddawo dashboard yo…", continue: "Genda mu maaso",
  accountDisabled: "Akawunti eno eyimiriziddwa.", fullName: "Amannya go gonna", enterNamePh: "Wandiika erinnya lyo", email: "Email", password: "Ekigambo eky'ekyama",
  passwordPh: "Ennukuta waakiri 8", authSetupTitle: "Okuyingira tekunnateekebwateekebwa",
  authSetupText: "Gatta Convex deployment era oteeke NEXT_PUBLIC_CONVEX_URL nga okuyingira n'okwewandiisa tebinnakozesebwa. Tewali bikwata ku kawunti biterekebwa mu kugezesa kuno.",
  portalCitizen: "Omutuuze", portalCitizenText: "Goberera alipoota zo era osome okuddamu kwa poliisi. Teweetaaga kawunti okuloopa omusango.",
  portalOfficer: "Omusirikale", portalOfficerText: "Ebibaddewo n'ebibalo. Akawunti ziweebwa abakulu bo.",
  portalAdmin: "Omukulu", portalAdminText: "Abakozi, akawunti za poliisi n'ebitebe bya poliisi.",

  passwordsDontMatch: "Ebigambo eby'ekyama ebipya tebifaanagana.", passwordChanged: "Ekigambo eky'ekyama kikyusiddwa.", passwordChangeFailed: "Ekigambo eky'ekyama tekisobodde kukyusibwa.",
  setOwnPassword: "Teekawo ekigambo kyo eky'ekyama", changePassword: "Kyusa ekigambo eky'ekyama",
  oneTimeIntro: "Oyingidde n'ekigambo eky'ekyama eky'omulundi gumu okuva ku mukulu wo. Londa ekikyo nga tonnagenda mu maaso.",
  oneTimePassword: "Ekigambo eky'ekyama eky'omulundi gumu", currentPassword: "Ekigambo eky'ekyama ky'okozesa kati", newPassword: "Ekigambo eky'ekyama ekipya (ennukuta waakiri 10)",
  repeatPassword: "Ddamu ekigambo eky'ekyama ekipya", savePassword: "Tereka ekigambo eky'ekyama",

  verifying: "Tukakasa ebikukwatako…", slowVerify: "Kitwala ebbanga okusinga bulijjo. Kebera omukutu gwo.", retry: "Gezaako nate", signInAgain: "Yingira nate",
  redirecting: "Tukutwala okuyingira…", policeOperations: "Emirimu gya Poliisi", navIncidents: "Ebibaddewo", navDashboard: "Ebibalo",
  navAdmin: "Abakulu", policeSections: "Ebitundu bya poliisi",
  role_citizen: "Omutuuze", role_officer: "Omusirikale", role_admin: "Omuduumizi / Omukulu", role_super_admin: "Super-admin",

  timeMin: "ddak. {m}", timeHour: "ssaawa {h} ddak. {m}", timeDay: "nnaku {d} ssaawa {h}",
  priority_p1: "P1 · Mangu ddala (ddak. 30)", priority_p2: "P2 · Kya bwangu (ssaawa 2)", priority_p3: "P3 · Bulijjo (ssaawa 24)", priority_p4: "P4 · Si kya bwangu (ssaawa 72)",
  firstResponseAfter: "Poliisi yasooka okuddamu oluvannyuma lwa {took} (ekiruubirirwa {target})", responseOverdue: "Okuddamu kuyiseeko {t}", responseDue: "Okuddamu kwetaagibwa mu {t}",

  outcome_close: "Ggala n'ekivuddemu", outcome_duplicate: "Ggala nga kiddiŋŋana", outcome_false: "Gaana nga si kituufu",
  "Resolved on scene": "Kigonjoddwa mu kifo", "Suspect arrested": "Ateeberezebwa akwatiddwa", "Referred to CID": "Kiweereddwa CID",
  "Referred to another agency": "Kiweereddwa ekitongole ekirala", "No offence disclosed": "Tewali musango gulabise",
  "Complainant could not be reached": "Eyaloopa tafunise", "Duplicate of an existing incident": "Kiddiŋŋana ekyaloopebwa edda",
  "Malicious or prank report": "Alipoota ey'obulimba oba ey'okusaaga", "Unrelated content": "Ebitakwatagana na musango", "No incident found at location": "Tewali kyasangiddwa mu kifo",
  incidents1: "Ekibaddewo 1", incidentsN: "Ebibaddewo {n}", filtered: " · ebironddwa", filters: "Sengejja", apply: "Kozesa",
  loadingIncidents: "Ebibaddewo bijja…", noIncidentsView: "Tewali kibaddewo wano", newIncidentsAuto: "Ebibaddewo ebipya birabikira wano byokka.",
  receivedAgo: "Kyafunibwa {ago} emabega · {date}", reporterDescription: "Ebyo eyaloopa by'annyonnyola", locationNotDetermined: "Ekifo tekimanyiddwa",
  gps: "GPS", notProvided: "teweereddwa", openInMaps: "Ggulawo ku maapu", assigned: "Akikwasiddwa:", unassigned: "Tewali akikwasiddwa", citizenRef: "Ennamba y'omutuuze",
  reporter: "Eyaloopa:", sharedByReporter: "(eyaloopa yabiraga)", anonymous: "Tamanyiddwa", evidence: "Obujulizi", noEvidence: "Tewali kifaananyi wadde vidiyo eweereddwa.",
  evidencePhoto: "Ekifaananyi ky'obujulizi", voiceStatement: "Sitatimenti y'eddoboozi", statementsN: "Sitatimenti n'obubaka ({n})",
  reporterAnon: "Eyaloopa (tamanyiddwa)", attachmentLink: "ekiweereddwako", occurrenceLogN: "Ekitabo ky'ebibaddewo ({n})",
  acknowledge: "Kkiriza", takeOwnership: "Kitwale", dispatch: "Sindika poliisi", priority: "Obukulu", closeDots: "Ggala…", duplicateDots: "Kiddiŋŋana…", unfoundedDots: "Si kituufu…",
  selectReason: "Londa ensonga (kya buwaze)", remarksPh: "Ebirala eby'okuwandiika (si kya buwaze)",
  recordedUnderName: "Kino kiwandiikibwa mu kitabo ky'ebibaddewo wansi w'erinnya lyo n'ennamba yo.", outcomeLabel: "Ekivuddemu:",
  messageToReporter: "Obubaka eri eyaloopa", messageToReporterPh: "Obubaka eri eyaloopa (amannya ge tegalagibwa)",
  unsupported: "Terina bujulizi", noIncidentType: "ekika ky'omusango tekironddwa", noDescription: "tewali ddoboozi wadde ebiwandiikiddwa",

  loadingStats: "Ebibalo bijja…", tileReceived: "Ebibaddewo ebifuniddwa", tileOpen: "Ebitannaggalwa", tileOverdue: "Ebiyiseeko (tewali kuddamu)", tileP1Open: "P1 ebitannaggalwa",
  tileMedianResponse: "Obudde obwa wakati obw'okusooka okuddamu", tileMedianClose: "Obudde obwa wakati obw'okuggala", tileClosed: "Ebiggaddwa", tileRejected: "Ebiddiŋŋana / si bituufu",
  opsDashboard: "Ebibalo by'emirimu", dashScope: "{scope} · ennaku {n} eziyise · bikyuka byokka", period: "Ebbanga",
  last7: "Ennaku 7 eziyise", last30: "Ennaku 30 eziyise", last90: "Ennaku 90 eziyise", last365: "Emyezi 12 egiyise",
  capped: "Kiraga ebibaddewo 2,000 ebisembyeyo mu bbanga lino.", summary: "Mu bufunze", needsAttention: "Kyetaaga okufiibwako",
  byStation: "Emirimu gya buli poliisi", station: "Poliisi", colOpen: "Ebitannaggalwa", colOverdue: "Ebiyiseeko", colClosed: "Ebiggaddwa", colTotal: "Byonna",
  colMedianResponse: "Okuddamu okwa wakati", noIncidentsPeriod: "Tewali kibaddewo mu bbanga lino.", byCategory: "Ebibaddewo okusinziira ku kika",
  hotspots: "Ebifo ebisinga (10)", overdueNote: "Ebiyiseeko = ebitannaggalwa poliisi by'etannaddamu mu bbanga eriteereddwawo (P1 ddak. 30, P2 ssaawa 2, P3 ssaawa 24, P4 ssaawa 72).",

  adminOnly: "Abakulu bokka.", personnelAdmin: "Okuddukanya abakozi",
  personnelIntro: "Obuvunaanyizibwa, poliisi, ennamba z'abasirikale, okukwasa emisango n'embeera y'akawunti. Buli nkyukakyuka ewandiikibwa.",
  show: "Laga", policePersonnel: "Abakozi ba poliisi", allAccounts: "Akawunti zonna",
  passwordNote: "Ebigambo eby'ekyama tebiterekebwa mu ngeri esomeka era tebisobola kulabibwa. Omusirikale bw'avaawo, kwasa abalala emisango gye egitannaggalwa era oyimirize akawunti ye; ebyafaayo bye bisigala wansi w'erinnya lye.",
  loadingPersonnel: "Abakozi bajja…", nOpen: "{n} egitannaggalwa", active: "Ekola", disabled: "Eyimiriziddwa",
  policeStations: "Ebitebe bya poliisi", stationsReviewIntro: "{n} tezinnakakasibwa. Ezitannakakasibwa zirabika dda ku maapu nga nzirugavu era nga ziwandiikiddwako “tekakasiddwa”. Kebera erinnya n'ekifo, oluvannyuma okakase.",
  allDistrictsN: "Disitulikiti zonna ({n})", searchStation: "Noonya erinnya lya poliisi", verified: "Ezikakasiddwa", unconfirmedN: "Ezitannakakasibwa ({n})",
  viewOnMap: "laba ku maapu", verify: "Kakasa", unverify: "Sazaamu okukakasa", delete: "Ggyawo", deleteConfirm: "Ggyawo {name}?",
  stationVerified: "Poliisi ekakasiddwa.", stationUnverified: "Okukakasa kusaziddwamu.", stationDeleted: "Poliisi eggyiddwawo.",
  noVerifiedMatch: "Tewali poliisi ekakasiddwa efaananako.", noUnconfirmedMatch: "Tewali poliisi etannakakasibwa efaananako.", previous: "← Emabega", next: "Ekiddako →",
  pageRange: "{from}–{to} ku {total} · olupapula {page}/{pages}", nStationsVerified: "Poliisi {n} zikakasiddwa.", nStationsUnverified: "Poliisi {n} okukakasa kusaziddwamu.",
  verifyAllN: "Kakasa zonna {n} ku lupapula luno", unverifyAllN: "Sazaamu okukakasa zonna {n} ku lupapula luno",
  role: "Obuvunaanyizibwa", roleUpdated: "Obuvunaanyizibwa bukyusiddwa.", accountDisabledMsg: "Akawunti eyimiriziddwa.", accountReenabled: "Akawunti ezzeemu okukola.",
  disableAccount: "Yimiriza akawunti", reenableAccount: "Zzaawo akawunti",
  passwordReset: "Ekigambo eky'ekyama eky'omulundi gumu ekipya kiweereddwa. Omusirikale afulumiziddwa buli wamu.", resetPassword: "Teekawo ekigambo eky'ekyama ekipya",
  badgeNumber: "Ennamba y'omusirikale", stationBadgeSaved: "Poliisi n'ennamba biterekeddwa.", loadingRecord: "Ebyafaayo by'emirimu bijja…",
  openCasesN: "Emisango egitannaggalwa gy'alina ({n})", noOpenCases: "Tewali misango egitannaggalwa.", handOverCases: "Kwasa emisango",
  handoverIntro: "Kitwala emisango gyonna {n} egitannaggalwa eri omusirikale omulala. Buli musango guwandiikibwamu okukwasa kuno; ennamba y'eyaloopa ekyakola.",
  receivingOfficer: "Omusirikale agifuna (kya buwaze)", reasonRequired: "Ensonga (kya buwaze)", remarksAuthority: "Ebirala / ennamba y'olukusa (si kya buwaze)",
  alsoDisable: "Era yimiriza akawunti eno", handOverDots: "Kwasa…", handoverConfirm: "Kakasa: kwasa emisango {n} okuva ku {from} eri {to}?",
  handoverConfirmDisable: "Kakasa: kwasa emisango {n} okuva ku {from} eri {to} era oyimirize akawunti?", confirmHandover: "Kakasa okukwasa",
  handoverRecorded: "Okukwasa kuwandiikiddwa.", closedCasesN: "Emisango egiggaddwa ({n})", noClosedCases: "Tewali misango egiggaddwa.",
  activityN: "Ebyakoleddwa (ebisembayo {n})", noActions: "Tewali byawandiikibwa.",
  "Officer relieved of duty": "Omusirikale aggyiddwa ku mulimu", "Officer transferred": "Omusirikale akyusiddwa", "Officer on leave": "Omusirikale ali mu luwummula",
  "Officer suspended pending inquiry": "Omusirikale ayimiriziddwa okunoonyereza kukyagenda mu maaso", "Workload redistribution": "Okugabanya emirimu",
  colReference: "Ennamba", colPriority: "Obuk.", colCategory: "Ekika", colStatus: "Embeera", colLocation: "Ekifo", colReceived: "Kyafunibwa",
  oneTimeTitle: "Eby'okuyingira eby'omulundi gumu — bilagibwa omulundi gumu gwokka", emailLabel: "Email:", passwordLabel: "Ekigambo eky'ekyama:",
  oneTimeHint: "Bino biwe omusirikale mu buntu, so si mu bubaka obw'olwatu. Ayingirira ku /police/login era alina okuteekawo ekigambo kye eky'ekyama amangu ddala.",
  copy: "Koppa", done: "Kiwedde", createAccountFailed: "Akawunti tesobodde kuggulwawo.", addStaff: "Yongerako omusirikale oba omukulu",
  emailSignIn: "Email (ey'okuyingira)", badgePh: "Ennamba y'omusirikale", stationOptional: "Poliisi (si kya buwaze)", creating: "Kiggulwawo…",
  group_environment: "Eby'obutonde", group_general: "Emisango emirala", categorySaveFailed: "Ekika tekisobodde kuterekebwa.", movedX: "{name} kijjuluziddwa.",
  hiddenTag: " · kikwekeddwa", addedTag: " · kyongeddwako", moveUp: "Yimusa {name}", moveDown: "Ssa wansi {name}",
  incidentCategories: "Ebika by'ebibaddewo",
  categoriesIntro: "Ebifaananyi abatuuze bye banyiga ku “Kiki ekibaddewo?”. Ebya “Birabika okusooka” birabika amangu; ebirala biri wansi wa “Laba ebirala”. Buli nkyukakyuka ewandiikibwa.",
  addCategory: "Yongerako ekika", categoryUpdated: "Ekika kikyusiddwa.", categoryAdded: "Ekika kyongeddwako.", editX: "Kyusa “{name}”", newCategory: "Ekika ekipya",
  picture: "Ekifaananyi", categoryNamePh: "Erinnya abatuuze lye balaba, okugeza Okwokya amanda", emojiPh: "Emoji, okugeza 🌳🔥", quickEmoji: "Emoji ez'amangu",
  emojiHint: "Kozesa ebifaananyi kimu oba bibiri omuntu atamanyi kusoma by'asobola okutegeera. Emoji empya ziyinza okulabika ng'obusanduuko obwereere ku ssimu enkadde.",
  group: "Ekibinja", environmentalCrime: "Emisango gy'obutonde", startingPriority: "Obukulu obw'okutandika", placement: "Gye kiteekebwa",
  shownFirst: "Birabika okusooka", underSeeMore: "Wansi wa “Laba ebirala”", visibleToCitizens: "Kirabibwa abatuuze", otherAlwaysVisible: " (Ebirala bulijjo birabika)",
  categoryReset: "Ekika kizziddwa ku kya mu kusooka.", resetToOriginal: "Zzaayo ku kya mu kusooka",
  categoryNameNote: "Erinnya literekebwa nga bwe liwandiikiddwa era lirabika mu nnimi zonna. Ebika ebyazimbibwamu birina n'amannya ag'Oluganda.",
};

export const LANGUAGES = { en: { short: "EN", name: "English", dict: en, locale: "en-UG", speech: "en-UG" }, lg: { short: "LG", name: "Luganda", dict: lg, locale: "lg-UG", speech: "lg-UG" } } as const;
export type Language = keyof typeof LANGUAGES;
const ORDER = Object.keys(LANGUAGES) as Language[];
const STORAGE_KEY = "cp-language";

/** Fill {name} placeholders: fill("Hello, {name}", { name: "Sarah" }). */
export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (whole, k: string) => (k in vars ? String(vars[k]) : whole));
}

/** Dates use the language's own format where the phone has it; otherwise Ugandan English (day before month), never US order. */
function dateLocale(lang: Language) {
  try { return Intl.DateTimeFormat.supportedLocalesOf([LANGUAGES[lang].locale]).length ? LANGUAGES[lang].locale : "en-UG"; } catch { return "en-UG"; }
}

type LangContext = { lang: Language; setLang: (l: Language) => void; next: () => void; t: Dict; locale: string; speechLang: string };
const Ctx = createContext<LangContext>({ lang: "en", setLang: () => undefined, next: () => undefined, t: en, locale: "en-UG", speechLang: "en-UG" });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");
  // Read the saved choice once on start (the pages are pre-built, so this cannot happen on the server).
  useEffect(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved && saved in LANGUAGES) setLangState(saved as Language); } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = useCallback((l: Language) => {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* storage unavailable */ }
  }, []);
  const value = useMemo<LangContext>(() => ({
    lang, setLang, next: () => setLang(ORDER[(ORDER.indexOf(lang) + 1) % ORDER.length]),
    t: LANGUAGES[lang].dict, locale: dateLocale(lang), speechLang: LANGUAGES[lang].speech,
  }), [lang, setLang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

/** The 🌐 EN / LG button. It is on every screen; the choice applies everywhere. */
export function LanguageToggle({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const { lang, next, t } = useLang();
  const other = ORDER[(ORDER.indexOf(lang) + 1) % ORDER.length];
  return <button type="button" onClick={next} aria-label={`${t.switchLanguage}: ${LANGUAGES[other].name}`} title={LANGUAGES[other].name}
    className={`flex min-h-11 shrink-0 items-center gap-1 rounded-xl border px-3 text-sm font-bold ${dark ? "border-slate-600 text-slate-100 hover:bg-slate-800" : "border-slate-300 bg-white text-[#102a43] hover:bg-slate-50"} ${className}`}>
    <span aria-hidden="true">🌐</span>{LANGUAGES[lang].short}
  </button>;
}

/** Home link and language button at the top of the inner pages. */
export function TopBar({ children }: { children?: ReactNode }) {
  const { t } = useLang();
  return <div className="flex items-center justify-between gap-2">
    <a href="/" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold shadow-sm hover:bg-slate-50">🏠 {t.home}</a>
    <div className="flex items-center gap-2">{children}<LanguageToggle /></div>
  </div>;
}
