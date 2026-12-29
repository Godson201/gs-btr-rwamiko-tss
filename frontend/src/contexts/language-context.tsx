'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Language = 'en' | 'rw';

const translations = {
  en: {
    'nav.home': 'View homepage', 'portal.return': 'Back to portal', 'portal.login': 'Portal login',
    'language.name': 'English', 'language.label': 'Language', 'language.settings': 'Language settings',
    'language.description': 'Choose the language used on this device.', 'language.saved': 'Your preference is saved automatically.',
    'nav.dashboard': 'Dashboard', 'nav.students': 'Students', 'nav.teachers': 'Teachers', 'nav.classes': 'Classes',
    'nav.modules': 'Modules', 'nav.parentApprovals': 'Parent Approvals', 'nav.admissions': 'Admissions',
    'nav.announcements': 'Announcements', 'nav.messages': 'Messages', 'nav.settings': 'Settings',
    'nav.schoolPosts': 'School Posts', 'nav.apply': 'Apply for Admission', 'account': 'Account', 'profile': 'Profile', 'logout': 'Log out',
    'portal.admin': 'Admin Portal', 'portal.teacher': 'Teacher Portal', 'portal.parent': 'Parent Portal',
    'message.admin': 'Leadership turns a shared vision into opportunities for every learner.',
    'message.teacher': 'A great teacher does more than share knowledge—they awaken possibility.',
    'message.parent': 'When school and family walk together, every learner moves forward.',
  },
  rw: {
    'nav.home': 'Reba ahabanza', 'portal.return': 'Subira muri sisitemu', 'portal.login': 'Injira muri sisitemu',
    'language.name': 'Kinyarwanda', 'language.label': 'Ururimi', 'language.settings': 'Igenamiterere ry’ururimi',
    'language.description': 'Hitamo ururimi ruzakoreshwa kuri iki gikoresho.', 'language.saved': 'Ururimi wahisemo ruhita rubikwa.',
    'nav.dashboard': 'Ahabanza', 'nav.students': 'Abanyeshuri', 'nav.teachers': 'Abarimu', 'nav.classes': 'Amashuri',
    'nav.modules': 'Amasomo', 'nav.parentApprovals': 'Kwemeza ababyeyi', 'nav.admissions': 'Kwakira abanyeshuri',
    'nav.announcements': 'Amatangazo', 'nav.messages': 'Ubutumwa', 'nav.settings': 'Igenamiterere',
    'nav.schoolPosts': 'Inkuru z’ishuri', 'nav.apply': 'Saba kwiga hano', 'account': 'Konti', 'profile': 'Umwirondoro', 'logout': 'Sohoka',
    'portal.admin': 'Urubuga rw’ubuyobozi', 'portal.teacher': 'Urubuga rw’umwarimu', 'portal.parent': 'Urubuga rw’umubyeyi',
    'message.admin': 'Ubuyobozi bwiza buhindura icyerekezo rusange amahirwe ya buri munyeshuri.',
    'message.teacher': 'Umwarimu mwiza ntiyigisha gusa; akangura ubushobozi bw’umunyeshuri.',
    'message.parent': 'Iyo ishuri n’umuryango bifatanyije, buri mwana atera imbere.',
  },
} as const;

const phraseRw: Record<string, string> = {
  "Your account was created. Submit a request below for each enrolled child. The school will verify your details.": "Konti yawe yafunguwe. Ohereza ubusabe kuri buri mwana wiga hano. Ishuri rizasuzuma amakuru yawe.",
  "You can use the parent portal once the school approves your account.": "Ishuri nirimara kwemeza konti yawe uzabona serivisi z'ababyeyi.",
  "Every parent account is verified by the school office before it can access the parent portal.": "Ubuyobozi bw'ishuri bubanza kwemeza konti ya buri mubyeyi.",
  "This email or phone number is already registered. Please sign in.": "Iyi imeyili cyangwa telefoni isanzwe ifite konti. Injira.",
  "Request recorded": "Ubusabe bwakiriwe",
  "Start with a task you enjoy. Compare possible careers and further study with your family. Confirm current levels and entry requirements with the school before applying.": "Hera ku byo ukunda gukora. Ganira n'umuryango wawe ku myuga n'amasomo wakomeza. Banza ubaze ishuri ibyiciro byakira abanyeshuri n'ibisabwa.",
  "Career guidance": "Ubujyanama mu guhitamo umwuga",
  "For parents": "Serivisi z’ababyeyi",
  "News and events": "Amakuru n’ibikorwa",
  "Track application": "Kurikirana ubusabe",
  "What would you like to build?": "Wifuza gukora iki mu gihe kizaza?",
  "Explore technical trades, see where they can lead and plan your next step with your family.": "Menya amashami y’imyuga n’akazi ajyanye na ko, ufatanye n’umuryango wawe guhitamo.",
  "AI illustration": "Ishusho yakozwe na AI",
  "All programmes": "Amashami yose",
  "Explore our programmes": "Menya amashami yacu",
  "About our school": "Ishuri ryacu",
  "Frequently asked questions": "Ibibazo bikunze kubazwa",
  "Visit our school": "Sura ishuri ryacu",
  "Install the school app": "Shyira porogaramu y’ishuri kuri telefoni",
  "Full name": "Amazina yose",
  "First and last names": "Andika amazina yawe yose",
  "Email or 10-digit MTN / Airtel number": "Imeyili cyangwa telefoni ya MTN / Airtel",
  "Create account": "Fungura konti",
  "Creating account...": "Konti irimo gufungurwa...",
  "Already have an account?": "Usanzwe ufite konti?",
  "At least 8 characters": "Nibura inyuguti 8",
  "Repeat your password": "Subiramo ijambo ry’ibanga",
  "Enter your first and last names": "Andika amazina yawe yose",
  "Enter a valid email or a 10-digit number starting with 072, 073, 078 or 079": "Andika imeyili cyangwa imibare 10 itangirwa na 072, 073, 078 cyangwa 079",
  "Use at least 8 characters": "Koresha nibura inyuguti 8",
  "Confirm your password": "Emeza ijambo ry’ibanga",
  "Passwords do not match": "Amagambo y’ibanga ntahuye",
  "You can add your profile and child’s details after signing up.": "Nyuma yo gufungura konti ushobora kuzuza umwirondoro wawe n’amakuru y’umwana.",
  "You can add your profile and child's details after signing up.": "Nyuma yo gufungura konti ushobora kuzuza umwirondoro wawe n’amakuru y’umwana wawe.",
  "Link a child": "Saba guhuzwa n’umwana",
  "Send a separate request for each child. The school verifies each request.": "Ohereza ubusabe kuri buri mwana. Ishuri rizabusuzuma.",
  "Request school review": "Ohereza ubusabe",
  "Student’s full name": "Amazina yose y’umunyeshuri",
  "Complete your profile": "Uzuza umwirondoro wawe",
  "Your account is awaiting approval": "Konti yawe itegereje kwemezwa",
  "Guardian email": "Imeyili y’umubyeyi",
  "Check status": "Reba aho ubusabe bugeze",
  "Review application": "Suzuma ubusabe",
  "My children": "Abana banjye",
  "What should I prepare?": "Ni iki ngomba gutegura?",
  "The application form asks for a PDF report card or result slip and a JPG student photo.": "Tegura indangamanota muri PDF n’ifoto y’umunyeshuri muri JPG.",
  "How can I follow my application?": "Nakurikirana nte ubusabe bwanjye?",
  "Use Track application with your application number and guardian email.": "Kanda kuri Kurikirana ubusabe, wandike nimero y’ubusabe n’imeyili y’umubyeyi.",
  "How do I link my child?": "Nahuza nte konti yanjye n’umwana wanjye?",
  "Create a parent account and submit your child’s details for school review.": "Fungura konti y’umubyeyi, wohereze amakuru y’umwana kugira ngo ishuri riyasuzume.",
  "In Ruramba, Nyaruguru, learners combine classroom study with practical work in technology, construction and accounting.": "Mu Murenge wa Ruramba mu Karere ka Nyaruguru, abanyeshuri biga ikoranabuhanga, ubwubatsi n’ibaruramari babishyira mu bikorwa.",
  "Possible careers": "Imyuga ushobora gukora",
  "Further study": "Amasomo wakomeza",
  "Enter your account email address. If you registered by phone only, contact the school office for help.": "Andika imeyili ya konti yawe. Niba wariyandikishije ukoresheje telefoni gusa, saba ubufasha ku ishuri.",

  'Home': 'Ahabanza', 'Our story': 'Inkuru yacu', 'Programmes': 'Amashami', 'Student life': 'Ubuzima bw’abanyeshuri',
  'Apply now': 'Saba kwiga hano', 'Portal login': 'Injira muri sisitemu', 'Access school portal': 'Injira ku rubuga rw’ishuri',
  'Apply for admission': 'Saba kwiga hano', 'Discover our school': 'Menya ishuri ryacu', 'Learning today.': 'Kwiga uyu munsi.',
  'Building tomorrow.': 'Kubaka ejo hazaza.', 'Excellent education, practical skills': 'Uburezi bwiza n’ubumenyi ngiro',
  'Our purpose': 'Intego yacu', 'A school where potential becomes purpose.': 'Ishuri rihindura ubushobozi intego ifatika.',
  'Technical pathways': 'Amashami ya tekiniki', 'Skills built for the real world.': 'Ubumenyi bugenewe isi nyakuri.',
  'Learn by doing': 'Kwiga ukora', 'Excellent education': 'Uburezi bwiza', 'Practice-led learning': 'Kwiga ushyira mu bikorwa',
  'Digital confidence': 'Ubushobozi mu ikoranabuhanga', 'Safe community': 'Umuryango utekanye', 'Career pathways': 'Amashami y’imyuga',
  'Your journey can start here.': 'Urugendo rwawe rushobora gutangirira hano.', 'View Google Map': 'Reba ikarita ya Google',
  'Hide Google Map': 'Hisha ikarita ya Google', 'Open directions in Google Maps': 'Fungura inzira muri Google Maps',
  'Enter the school portal': 'Injira ku rubuga rw’ishuri', 'Welcome back': 'Murakaza neza nanone',
  'Sign in to the School Management System': 'Injira muri sisitemu y’imicungire y’ishuri', 'Email or phone number': 'Imeyili cyangwa nimero ya telefoni',
  'Password': 'Ijambo ry’ibanga', 'Forgot password?': 'Wibagiwe ijambo ry’ibanga?', 'Sign in': 'Injira',
  'Signing in…': 'Birimo kwinjira…', 'Are you a parent?': 'Uri umubyeyi?', 'Create an account': 'Fungura konti',
  'Create parent account': 'Fungura konti y’umubyeyi', 'Personal details': 'Amakuru bwite', 'Next': 'Komeza', 'Back': 'Subira inyuma',
  'First name': 'Izina', 'Last name': 'Izina ry’umuryango', 'Phone number': 'Nimero ya telefoni', 'Email address': 'Imeyili',
  'Date of birth': 'Itariki y’amavuko', 'Gender': 'Igitsina', 'Male': 'Gabo', 'Female': 'Gore', 'Other': 'Ikindi',
  'Profile': 'Umwirondoro', 'Log out': 'Sohoka', 'Settings': 'Igenamiterere', 'Dashboard': 'Ahabanza',
  'Students': 'Abanyeshuri', 'Teachers': 'Abarimu', 'Parents': 'Ababyeyi', 'Classes': 'Amashuri', 'Modules': 'Amasomo',
  'Announcements': 'Amatangazo', 'Messages': 'Ubutumwa', 'Admissions': 'Kwakira abanyeshuri', 'Loading…': 'Birimo gutegurwa…',
  'No records found.': 'Nta makuru abonetse.', 'Save changes': 'Bika impinduka', 'Saving…': 'Birimo kubikwa…',
  'Who is completing this form?': 'Ni nde wuzuza iyi fomu?',
  'Parent or guardian': 'Umubyeyi cyangwa umurera', 'Student': 'Umunyeshuri', 'Student information': 'Amakuru y’umunyeshuri',
  'Previous school': 'Ishuri yigagamo', 'Previous school location': 'Aho ishuri yigagamo riherereye',
  'Average marks obtained (%)': 'Impuzandengo y’amanota yabonye (%)', 'Level applying for': 'Icyiciro asaba kujyamo',
  'Preferred programme': 'Ishami yifuza', 'Reason for changing school': 'Impamvu yo guhindura ishuri',
  'Relationship to student': 'Isano afitanye n’umunyeshuri', 'Current residence of student or parent': 'Aho umunyeshuri cyangwa umubyeyi atuye',
  'Province': 'Intara', 'District': 'Akarere', 'Sector': 'Umurenge', 'Cell': 'Akagari', 'Village': 'Umudugudu',
  'Additional information': 'Andi makuru', 'Submit application': 'Ohereza ubusabe', 'Submitting…': 'Birimo koherezwa…',
  'Application received': 'Ubusabe bwakiriwe', 'Application number': 'Nimero y’ubusabe', 'Return to homepage': 'Subira ahabanza',
  'Admission applications': 'Ubusabe bwo kwiga', 'Current residence': 'Aho atuye ubu',
  'Guardian': 'Umubyeyi/umurera', 'Contact': 'Aho wababariza', 'Reason for transfer': 'Impamvu yo kwimuka', 'Average marks': 'Impuzandengo y’amanota',
  'PENDING': 'BIRATEGEREJE', 'UNDER REVIEW': 'BIRASUZUMWA', 'ACCEPTED': 'BYEMEWE', 'REJECTED': 'BYANZWE',
  'Welcome,': 'Murakaza neza,', 'Your linked children': 'Abana bahujwe na konti yawe', 'Your assigned classes and modules': 'Amashuri n’amasomo washinzwe',
  'Overview of G.S BTR RWAMIKO TSS': 'Incamake ya G.S BTR RWAMIKO TSS', 'No admission applications yet': 'Nta busabe bwo kwiga buraboneka',
  'Select province': 'Hitamo intara', 'Select district': 'Hitamo akarere', 'Select sector': 'Hitamo umurenge', 'Select cell': 'Hitamo akagari', 'Select village': 'Hitamo umudugudu',
  'About': 'Ibyerekeye ishuri', 'Academics': 'Amasomo', 'Skills • Character • Future': 'Ubumenyi • Indangagaciro • Ejo hazaza',
  'At G.S BTR Rwamiko TSS, knowledge meets practice. We prepare young people to think boldly, master real skills, and create a prosperous Rwanda.': 'Muri G.S BTR Rwamiko TSS, ubumenyi bujyana n’ibikorwa. Dutegura urubyiruko gutekereza kure, kumenya imyuga no kubaka u Rwanda ruteye imbere.',
  'Rooted in Rwamiko and focused on the future, our learning community combines strong academics, technical mastery, discipline, and collaboration.': 'Dushingiye i Rwamiko kandi duharanira ejo hazaza, duhuza amasomo meza, ubumenyi bwa tekiniki, ikinyabupfura n’ubufatanye.',
  'Join a community shaped by ambition, practical knowledge, and a shared commitment to progress.': 'Injira mu muryango urangwa n’intego, ubumenyi ngiro n’ubwitange mu iterambere.',
  'Create a parent account': 'Fungura konti y’umubyeyi', 'New password': 'Ijambo ry’ibanga rishya', 'Confirm password': 'Emeza ijambo ry’ibanga',
  'Nickname (optional)': 'Izina bakwita (si ngombwa)', 'Job title': 'Umurimo ukora', 'Occupation': 'Umwuga',
  'Where do you currently live?': 'Utuye he ubu?', 'Where do you work? (optional)': 'Ukora he? (si ngombwa)',
  'Admission number': 'Nimero y’umunyeshuri', "Student's last name": 'Izina ry’umuryango ry’umunyeshuri', "Student's full name": 'Amazina yose y’umunyeshuri',
  'Browse the public website': 'Reba urubuga rusange', 'Set a new password': 'Shyiraho ijambo ry’ibanga rishya',
  'This link is valid for 1 hour': 'Iyi link imara isaha imwe', 'Reset your password': 'Hindura ijambo ry’ibanga',
  'Enter your account email address': 'Andika imeyili ya konti yawe', 'My Profile': 'Umwirondoro wanjye',
  'Manage your personal details and photo.': 'Genzura amakuru yawe bwite n’ifoto.', 'Chat with the school administration': 'Ganira n’ubuyobozi bw’ishuri',
  'Updates from the administration': 'Amakuru aturuka ku buyobozi', 'Updates from the school': 'Amakuru aturuka ku ishuri',
  'School Posts': 'Inkuru z’ishuri', 'Publish school-wide posts shown on every dashboard': 'Tangaza inkuru z’ishuri zigaragara kuri buri rubuga',
  'Featured': 'Byatoranyijwe', 'Featured Posts': 'Inkuru z’ingenzi', 'Close': 'Funga', 'None': 'Nta na kimwe',
  'Manage teaching staff records': 'Genzura amakuru y’abarimu', 'Add Teacher': 'Ongeraho umwarimu', 'Department': 'Ishami',
  'Qualification': 'Impamyabumenyi', 'Specialization': 'Umwihariko', 'Manage student records and class placement': 'Genzura amakuru y’abanyeshuri n’amashuri bigamo',
  'Add Student': 'Ongeraho umunyeshuri', 'Temporary password': 'Ijambo ry’ibanga ry’agateganyo', 'Class': 'Ishuri',
  'Academic year': 'Umwaka w’amashuri', 'Address (optional)': 'Aderesi (si ngombwa)', 'Parent (optional)': 'Umubyeyi (si ngombwa)',
  'Conversations with parents and teachers': 'Ibiganiro n’ababyeyi n’abarimu', 'Control what parents can see on their dashboard': 'Genzura ibyo ababyeyi babona ku rubuga rwabo',
  'Announcement categories visible to parents': 'Ibyiciro by’amatangazo ababyeyi babona', 'Review student and parent submissions and their academic documents.': 'Suzuma ubusabe bw’abanyeshuri n’ababyeyi hamwe n’inyandiko z’amasomo.',
  'Loading applications…': 'Ubusabe burimo gutegurwa…', 'Applying for': 'Icyiciro asaba', 'Manage class groups and capacity': 'Genzura amashuri n’umubare w’abanyeshuri',
  'Add Class': 'Ongeraho ishuri', 'Class name': 'Izina ry’ishuri', 'Level': 'Icyiciro', 'Section (optional)': 'Ishami (si ngombwa)',
  'Capacity (optional)': 'Umubare ntarengwa (si ngombwa)', 'Manage course modules (code, credits, competences)': 'Genzura amasomo, amanota n’ubushobozi',
  'Add Module': 'Ongeraho isomo', 'Module code': 'Kode y’isomo', 'Module name': 'Izina ry’isomo', 'Credits': 'Amanota',
  'Learning hours': 'Amasaha yo kwiga', 'Competences (one per line)': 'Ubushobozi (bumwe kuri buri murongo)', 'Core module': 'Isomo ry’ingenzi',
  'Post updates shared with parents and teachers': 'Tangaza amakuru ahabwa ababyeyi n’abarimu', 'Matched': 'Byahujwe',
  'Unverified claim': 'Amakuru ataremezwa', 'Pending': 'Birategereje', 'Approved': 'Byemewe', 'Rejected': 'Byanzwe',
  'Unassigned': 'Ntabwo irahabwa', 'Assign Module to Class': 'Shyira isomo mu ishuri', 'Module': 'Isomo',
  'Teacher (optional)': 'Umwarimu (si ngombwa)', 'Assigned Modules': 'Amasomo yatanzwe', 'Title': 'Umutwe', 'Content': 'Ibirimo',
  'Category': 'Icyiciro', 'Audience': 'Abagenewe', 'Expires on (optional)': 'Bizarangirira (si ngombwa)', 'Published': 'Byatangajwe',
  'Feature on all dashboards': 'Bigaragaze ku mbuga zose', 'Profile photo': 'Ifoto y’umwirondoro',
  'Teacher details': 'Amakuru y’umwarimu', 'Other school name': 'Izina ry’irindi shuri', 'Parent / guardian details': 'Amakuru y’umubyeyi cyangwa umurera',
  'Emergency contact': 'Telefoni y’ubutabazi', 'Residence': 'Aho atuye', 'Workplace': 'Aho akorera', 'Media': 'Amafoto n’inyandiko',
  'No messages yet. Say hello!': 'Nta butumwa buraboneka. Tangira ikiganiro!', 'Loading announcements…': 'Amatangazo arimo gutegurwa…',
  'Classes & Trades': 'Amashuri n’amashami', 'Teaching Modules': 'Amasomo yigishwa', 'Attendance': 'Kwitabira ishuri',
  'Assessments': 'Isuzumabumenyi', 'Marks': 'Amanota', 'Question Bank': 'Ikigega cy’ibibazo', 'Notes & Manuals': 'Inyandiko n’imfashanyigisho',
  'Good Conduct': 'Imyitwarire myiza', 'Teacher command centre': 'Ihuriro ry’imirimo y’umwarimu', 'Welcome back,': 'Murakaza neza nanone,',
  'Teaching tools': 'Ibikoresho by’umwarimu', 'Assigned classes': 'Amashuri washinzwe', 'Teaching modules': 'Amasomo wigisha',
  'Active learners': 'Abanyeshuri biga', 'Current term': 'Igihembwe turimo', 'Take attendance': 'Andika abitabiriye',
  'Assessments & exams': 'Isuzumabumenyi n’ibizamini', 'Marks management': 'Imicungire y’amanota', 'Question bank': 'Ikigega cy’ibibazo',
  'Notes & manuals': 'Inyandiko n’imfashanyigisho', 'Student conduct': 'Imyitwarire y’abanyeshuri', 'My teaching allocation': 'Amasomo n’amashuri nshinzwe',
  'View all': 'Reba byose', 'Class Attendance': 'Kwitabira ishuri', 'Learner Conduct': 'Imyitwarire y’abanyeshuri',
  'Marks Management': 'Imicungire y’amanota', 'Assessments & Exams': 'Isuzumabumenyi n’ibizamini', 'Workspace records': 'Inyandiko zakozwe',
  'Class and module': 'Ishuri n’isomo', 'Date': 'Itariki', 'Mark all present': 'Shyiraho ko bose bahari', 'Learner': 'Umunyeshuri',
  'Attendance status': 'Uko yitabiriye', 'Select status': 'Hitamo uko yitabiriye', 'Present': 'Yahari', 'Absent': 'Yasibye',
  'Late': 'Yakererewe', 'Excused': 'Yasabwe uruhushya', 'Save attendance register': 'Bika urutonde rw’abitabiriye',
  'Add question': 'Ongeraho ikibazo', 'Upload resource': 'Ohereza imfashanyigisho', 'Add conduct record': 'Andika imyitwarire',
  'Create assessment': 'Kora isuzumabumenyi', 'Enter marks': 'Andika amanota', 'Plan module': 'Tegura isomo', 'Type': 'Ubwoko',
  'Save draft': 'Bika umushinga', 'Cancel': 'Hagarika', 'Filter': 'Shungura', 'Manage': 'Genzura',
  'School updates': 'Amakuru y’ishuri', 'School portal': 'Urubuga rw’ishuri', 'View homepage': 'Reba ahabanza',
  'Get the app': 'Shyira porogaramu ku gikoresho', 'Open navigation': 'Fungura inzira', 'Portal navigation': 'Inzira za sisitemu',
  'Enter your email or phone number': 'Andika imeyili cyangwa nimero ya telefoni', 'Password is required': 'Ijambo ry’ibanga rirakenewe',
  'Email and password are required': 'Imeyili cyangwa telefoni n’ijambo ry’ibanga birakenewe', 'Invalid credentials': 'Imeyili, telefoni cyangwa ijambo ry’ibanga si byo',
  'This account has been deactivated': 'Iyi konti yahagaritswe',
  'Connecting to the school server. It may take about a minute to start. Please keep this page open.': 'Turimo guhuza na seriveri y’ishuri. Ishobora gufata umunota umwe gutangira. Komeza uru rupapuro rufunguye.',
  'The school server is taking too long to respond. Please try again.': 'Seriveri y’ishuri itinze gusubiza. Ongera ugerageze.',
  'Unable to connect to the school. Check your internet connection and try again.': 'Ntibishobotse guhuza n’ishuri. Reba interineti yawe wongere ugerageze.',
  'The login service is temporarily unavailable. Please try again shortly.': 'Serivisi yo kwinjira ntiri kuboneka ubu. Ongera ugerageze mu kanya.',
  'The login service is not configured. Please contact the school administrator.': 'Serivisi yo kwinjira ntirashyirwaho neza. Vugana n’ubuyobozi bw’ishuri.',
  'The school database is temporarily unavailable. Please try again shortly.': 'Ububiko bw’amakuru y’ishuri ntiburi kuboneka ubu. Ongera ugerageze mu kanya.',
  'The service is temporarily unavailable. Please try again.': 'Serivisi ntiri kuboneka ubu. Ongera ugerageze.',
  'The service returned an invalid response. Please try again.': 'Serivisi yatanze igisubizo kitari cyo. Ongera ugerageze.',
  'The login service returned an invalid response. Please try again shortly.': 'Serivisi yo kwinjira yatanze igisubizo kitari cyo. Ongera ugerageze mu kanya.',
  'Education ecosystem': 'Urwego rw’uburezi', 'Partners & Stakeholders': 'Abafatanyabikorwa n’inzego bireba',
  'Official institutions supporting education, skills development, assessment, employment, and progression in Rwanda.': 'Inzego zemewe zifasha uburezi, guteza imbere ubumenyi, isuzuma, umurimo no gukomeza amashuri mu Rwanda.',
  'Ministry of Education': 'Minisiteri y’Uburezi', 'Rwanda TVET Board': 'Urwego rw’Igihugu rushinzwe TVET',
  'Rwanda Basic Education Board': 'Urwego rw’Igihugu rushinzwe Uburezi bw’Ibanze',
  'National Examination and School Inspection Authority': 'Ikigo cy’Igihugu gishinzwe Ibizamini n’Ubugenzuzi bw’Amashuri',
  'Ministry of Public Service and Labour': 'Minisiteri y’Abakozi ba Leta n’Umurimo', 'Rwanda Polytechnic': 'Rwanda Polytechnic',
};

const phraseEn = Object.fromEntries(Object.entries(phraseRw).map(([english, kinyarwanda]) => [kinyarwanda, english]));

function translatePage(language: Language) {
  const translate = (value: string) => {
    const leading = value.match(/^\s*/)?.[0] ?? '';
    const trailing = value.match(/\s*$/)?.[0] ?? '';
    const core = value.trim();
    if (!core) return value;
    const english = phraseEn[core] ?? core;
    if (language === 'rw' && english.startsWith('Welcome, ')) return `${leading}${english.replace('Welcome, ', 'Murakaza neza, ')}${trailing}`;
    if (language === 'en' && core.startsWith('Murakaza neza, ')) return `${leading}${core.replace('Murakaza neza, ', 'Welcome, ')}${trailing}`;
    return `${leading}${language === 'rw' ? (phraseRw[english] ?? core) : english}${trailing}`;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node as Text;
    const parent = textNode.parentElement;
    if (!parent || ['SCRIPT', 'STYLE'].includes(parent.tagName) || parent.closest('[data-no-translate]')) continue;
    const current = textNode.nodeValue ?? '';
    const translated = translate(current);
    if (translated !== current) textNode.nodeValue = translated;
  }
  document.querySelectorAll('[placeholder], [title], [aria-label]').forEach(element => {
    for (const attribute of ['placeholder', 'title', 'aria-label']) {
      const current = element.getAttribute(attribute); if (!current) continue;
      const translated = translate(current);
      if (translated !== current) element.setAttribute(attribute, translated);
    }
  });
}

export type TranslationKey = keyof typeof translations.en;
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; t: (key: TranslationKey) => string };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = localStorage.getItem('school-language');
      if (saved === 'en' || saved === 'rw') setLanguageState(saved);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);
  const setLanguage = (value: Language) => { setLanguageState(value); localStorage.setItem('school-language', value); document.documentElement.lang = value; };
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  useEffect(() => {
    const options: MutationObserverInit = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] };
    let frame = 0;
    const observer = new MutationObserver(() => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        observer.disconnect();
        translatePage(language);
        observer.observe(document.body, options);
      });
    });
    translatePage(language);
    observer.observe(document.body, options);
    return () => { window.cancelAnimationFrame(frame); observer.disconnect(); };
  }, [language]);
  const value = useMemo(() => ({ language, setLanguage, t: (key: TranslationKey) => translations[language][key] ?? translations.en[key] }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() { const context = useContext(LanguageContext); if (!context) throw new Error('useLanguage must be used within LanguageProvider'); return context; }
