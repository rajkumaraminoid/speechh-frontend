// Realistic DEMO conversation scripts (Tamil / Tanglish / English). NOT real AI output.
// seg: index into the topic's segments, used to derive source timestamps.
const seg = (speaker, start, lang, text, flags = {}) => ({ speaker, start, lang, text, ...flags });

export const TOPICS = {
  property: {
    label: 'Property title dispute',
    segments: [
      seg('S1', 4, 'mixed', 'வணக்கம். உட்காருங்க. இன்னைக்கு நம்ம உங்க property case பத்தி பேசலாம்.'),
      seg('S2', 15, 'en', "Good morning sir. Yes, it is about my father's land in Tambaram. My uncle is claiming it now."),
      seg('S1', 38, 'mixed', 'இந்த property documents உங்க கிட்ட இருக்கா?'),
      seg('S2', 49, 'ta-en', 'Yes sir, registration document irukku. Aana original uncle kitta irukku.', { important: true }),
      seg('S1', 71, 'mixed', 'சரி. அதற்கான copy ஏதாவது இருக்கிறதா?'),
      seg('S2', 83, 'ta-en', 'Certified copy sub-registrar office-la apply panni vangunen sir. Patta copy-um irukku, but name change aagala.'),
      seg('S1', 110, 'en', 'Okay. When did your father purchase this land, and do you have the sale deed number?'),
      seg('S2', 128, 'ta-en', '1998-la sir. Sale deed number 2184 of 1998. Around 2400 sq ft. Uncle 2024-la oru settlement deed show panraru.', { important: true }),
      seg('S1', 160, 'mixed', 'அந்த Settlement deed எப்போ register ஆச்சு? யார் witness?'),
      seg('S2', 176, 'ta-en', 'Adhu 2019-nu solraru sir. Aana appa 2018-le death aayitaru. Witness name Murugan nu solranga.', { important: true }),
      seg('S1', 205, 'en', 'That is an important point. If your father passed away in 2018, a deed dated 2019 would be doubtful. We need the death certificate.'),
      seg('S2', 224, 'ta-en', 'Death certificate irukku sir. Naan 3 lakh rupees advance oru broker-ku kuduthen, aana adhu ippo worry-a irukku.', { uncertain: true }),
      seg('S1', 252, 'en', 'We will file for declaration and permanent injunction. Please bring the encumbrance certificate for the last 30 years and the patta by next Friday.'),
      seg('S2', 275, 'ta-en', 'Sure sir. Court fee evlo aagum? Naan konjam budget-la irukken.'),
      seg('S1', 292, 'mixed', 'Estimate நான் அனுப்பறேன். முதல்ல legal notice அனுப்பலாம், 15 days wait பண்ணலாம்.'),
      seg('S2', 311, 'en', 'Thank you sir. I will bring the documents on Friday.'),
    ],
    overall: 'The client reports that his late father purchased about 2,400 sq ft of land in Tambaram in 1998 (sale deed no. 2184 of 1998). The client\'s uncle now relies on a settlement deed said to be registered in 2019, although the father reportedly died in 2018. The advocate recommends a suit for declaration and permanent injunction, preceded by a legal notice, and requests supporting documents.',
    quick: 'Land dispute with uncle over a 1998 purchase; uncle\'s 2019 settlement deed appears doubtful because the father died in 2018. Legal notice, then declaration + injunction suit proposed.',
    sections: {
      clientStatements: [
        { text: 'Registration document is with the client, but the original is with the uncle.', seg: 3 },
        { text: 'Certified copy was applied for at the sub-registrar office; patta copy exists but name change is pending.', seg: 5 },
        { text: 'Uncle claims a settlement deed registered in 2019; the father died in 2018.', seg: 9 },
        { text: 'Client paid a ₹3 lakh advance to a broker and is worried about it.', seg: 11 },
      ],
      advocateDiscussion: [
        { text: 'A deed dated after the executant\'s death would be doubtful; death certificate required.', seg: 10 },
        { text: 'Proposed filing of a suit for declaration and permanent injunction.', seg: 12 },
        { text: 'Legal notice to be sent first with a 15-day response window.', seg: 14 },
      ],
      keyFacts: [
        { text: 'Land at Tambaram, approx. 2,400 sq ft, purchased by father in 1998.', seg: 7 },
        { text: 'Sale deed number 2184 of 1998.', seg: 7 },
        { text: 'Settlement deed allegedly registered in 2019; witness named Murugan.', seg: 9 },
      ],
      clientConcerns: [
        { text: 'Original title document is in the uncle\'s possession.', seg: 3 },
        { text: 'Concern about the ₹3 lakh broker advance.', seg: 11 },
        { text: 'Court fee and overall budget.', seg: 13 },
      ],
      legalTopics: [
        { text: 'Declaration of title and permanent injunction', seg: 12 },
        { text: 'Validity of a settlement deed executed after the executant\'s death', seg: 10 },
        { text: 'Patta / mutation of revenue records', seg: 5 },
      ],
      importantDates: [
        { text: '1998 – purchase of the land by the client\'s father', seg: 7 },
        { text: '2018 – death of the client\'s father', seg: 9 },
        { text: '2019 – alleged registration of settlement deed', seg: 9 },
        { text: 'Next Friday – client to bring documents', seg: 12 },
      ],
      documents: [
        { text: 'Sale deed no. 2184 of 1998 (original with uncle)', seg: 7 },
        { text: 'Certified copy from sub-registrar office', seg: 5 },
        { text: 'Patta copy', seg: 5 },
        { text: 'Death certificate of the client\'s father', seg: 11 },
        { text: 'Encumbrance certificate (30 years) – requested', seg: 12 },
      ],
      names: [
        { text: 'Murugan – named as witness to the alleged 2019 settlement deed', seg: 9 },
        { text: 'Client\'s uncle – opposing party', seg: 1 },
      ],
      financial: [
        { text: '₹3 lakh advance paid to a broker', seg: 11 },
        { text: 'Court fee estimate requested by client', seg: 13 },
      ],
      contradictions: [
        { text: 'Uncle says the deed was registered in 2019, but the client says the father died in 2018.', seg: 9 },
        { text: 'Client says the broker advance is "a worry" but the purpose of the advance is not explained.', seg: 11 },
      ],
      missing: [
        { text: 'Survey number and patta number of the land', seg: null },
        { text: 'Details of the broker and what the ₹3 lakh advance was for', seg: 11 },
        { text: 'Exact registration date and sub-registrar office of the settlement deed', seg: 8 },
      ],
      followUps: [
        { text: 'Has the uncle taken possession of the property or only claimed title?', seg: null },
        { text: 'Are there other legal heirs of the father?', seg: null },
        { text: 'Was the broker advance documented in writing?', seg: 11 },
      ],
      actions: [
        { text: 'Client to bring EC (30 years), patta and death certificate', seg: 12, priority: 'High', dueIn: 3 },
        { text: 'Advocate to send fee estimate to client', seg: 14, priority: 'Medium', dueIn: 2 },
        { text: 'Draft and send legal notice to the uncle', seg: 14, priority: 'High', dueIn: 5 },
      ],
    },
    background: 'Client is the legal heir of the late purchaser of a Tambaram plot and is resisting a rival title claim by his paternal uncle.',
  },

  cheque: {
    label: 'Cheque dishonour (NI Act s.138)',
    segments: [
      seg('S1', 5, 'en', 'Please tell me about the cheque that bounced.'),
      seg('S2', 14, 'ta-en', 'Sir, Suresh-ku 5 lakh loan kuduthen. Avar cheque number 458921 kuduthaar, HDFC bank. October 20-la bounce aachu, insufficient funds.', { important: true }),
      seg('S1', 42, 'mixed', 'Bank memo வந்துச்சா? எப்போ notice அனுப்பினீங்க?'),
      seg('S2', 55, 'ta-en', 'Memo irukku sir. Notice innum anuppala. Memo vandhu 40 days aayiduchu.', { important: true }),
      seg('S1', 80, 'en', 'Under Section 138 of the NI Act the demand notice must be issued within 30 days of the return memo. That is a serious concern.'),
      seg('S2', 98, 'ta-en', 'Aiyo sir. Naan WhatsApp-la ketten, avar "pay pannuren"-nu sonnaru.', { uncertain: true }),
      seg('S1', 120, 'en', 'Do you have those WhatsApp messages and any written loan agreement?'),
      seg('S2', 135, 'ta-en', 'Loan agreement illa sir. Bank transfer proof irukku, 2 payments - 3 lakh and 2 lakh.'),
      seg('S1', 160, 'mixed', 'சரி. Limitation பற்றி நாம் பார்க்கணும். Legal options discuss பண்ணுவோம்.'),
      seg('S2', 178, 'en', 'Please do whatever is possible sir. I will send the screenshots tonight.'),
    ],
    overall: 'The client lent ₹5 lakh to Suresh and received a cheque (no. 458921, HDFC Bank) that was dishonoured on 20 October for insufficient funds. About 40 days have passed since the return memo and no demand notice has been sent. The advocate flagged the 30-day notice requirement under Section 138 and asked for supporting evidence.',
    quick: 'Cheque of ₹5 lakh dishonoured on 20 Oct; demand notice not sent within ~40 days — limitation risk under NI Act s.138.',
    sections: {
      clientStatements: [
        { text: 'Lent ₹5 lakh to Suresh against a cheque; cheque dishonoured for insufficient funds.', seg: 1 },
        { text: 'Bank return memo is available but no notice has been sent; 40 days have elapsed.', seg: 3 },
        { text: 'Suresh promised on WhatsApp to pay.', seg: 5 },
      ],
      advocateDiscussion: [
        { text: 'Demand notice must be issued within 30 days of the return memo under s.138.', seg: 4 },
        { text: 'Requested WhatsApp messages and any loan agreement.', seg: 6 },
        { text: 'Limitation and available legal options to be examined.', seg: 8 },
      ],
      keyFacts: [
        { text: 'Cheque no. 458921, HDFC Bank, dishonoured on 20 October for insufficient funds.', seg: 1 },
        { text: 'No written loan agreement; two bank transfers (₹3 lakh and ₹2 lakh).', seg: 7 },
      ],
      clientConcerns: [
        { text: 'Delay in sending the demand notice may defeat the complaint.', seg: 3 },
        { text: 'No written loan agreement.', seg: 7 },
      ],
      legalTopics: [
        { text: 'Section 138, Negotiable Instruments Act', seg: 4 },
        { text: 'Limitation for demand notice and complaint', seg: 8 },
        { text: 'Proof of legally enforceable debt', seg: 7 },
      ],
      importantDates: [
        { text: '20 October – cheque dishonoured', seg: 1 },
        { text: '~40 days after the memo – notice still not sent', seg: 3 },
      ],
      documents: [
        { text: 'Bank return memo', seg: 3 },
        { text: 'Bank transfer proofs (₹3 lakh + ₹2 lakh)', seg: 7 },
        { text: 'WhatsApp message screenshots (to be sent)', seg: 9 },
      ],
      names: [{ text: 'Suresh – drawer of the cheque / borrower', seg: 1 }],
      financial: [
        { text: '₹5 lakh loan amount', seg: 1 },
        { text: 'Payments of ₹3 lakh and ₹2 lakh by bank transfer', seg: 7 },
      ],
      contradictions: [
        { text: 'Client says the memo is 40 days old but has not yet clarified the exact memo date.', seg: 3 },
      ],
      missing: [
        { text: 'Exact date of the return memo', seg: 3 },
        { text: 'Date and mode of any earlier demand', seg: null },
        { text: 'Suresh\'s full address for service of notice', seg: null },
      ],
      followUps: [
        { text: 'Was a notice sent by any other mode (email / WhatsApp)?', seg: null },
        { text: 'Was the cheque presented more than once?', seg: null },
      ],
      actions: [
        { text: 'Client to send WhatsApp screenshots and bank proofs', seg: 9, priority: 'High', dueIn: -3 },
        { text: 'Advocate to confirm exact return-memo date and limitation position', seg: 8, priority: 'High', dueIn: 1 },
      ],
    },
    background: 'Client is a private lender seeking to recover ₹5 lakh through proceedings under Section 138 of the Negotiable Instruments Act.',
  },

  tenancy: {
    label: 'Tenancy eviction & arrears',
    segments: [
      seg('S1', 4, 'en', 'Welcome. Please tell me about the tenancy issue.'),
      seg('S2', 15, 'ta-en', 'Sir, T Nagar-la en shop 2021-la Mr. Anwar-ku rent-ku kuduthen. Monthly rent 45,000. 6 months-a rent varala.', { important: true }),
      seg('S1', 44, 'mixed', 'Rental agreement இருக்கா? Advance எவ்வளவு?'),
      seg('S2', 56, 'ta-en', '11 months agreement sir, 2022-laye expire aayiduchu. Advance 2 lakh irukku.'),
      seg('S1', 80, 'en', 'Since the agreement expired, he may be holding over. Did you accept rent after the expiry?'),
      seg('S2', 96, 'ta-en', 'Aamam sir, accept pannen. Cash-la mattum, receipt kudukala.', { uncertain: true }),
      seg('S1', 120, 'mixed', 'Cash payment-க்கு receipt இல்லை என்றால் proof கஷ்டம். Eviction notice அனுப்பணும்.'),
      seg('S3', 142, 'en', 'Dad, we also have the electricity bills for the shop. They may help show occupation.'),
      seg('S2', 158, 'ta-en', 'Aama, aana bill Anwar peru-la irukku.'),
      seg('S1', 176, 'en', 'Good. We will send a legal notice for arrears and eviction and then consider filing before the appropriate forum.'),
    ],
    overall: 'The client let a shop in T Nagar to Mr. Anwar in 2021 at ₹45,000 per month. The 11-month agreement expired in 2022 but the tenant continued in occupation; rent has been unpaid for six months. The advocate recommends a legal notice for arrears and eviction, noting that cash rent without receipts weakens proof.',
    quick: 'Shop tenant in arrears for 6 months (₹45,000/month) after agreement expiry in 2022; legal notice for arrears and eviction recommended.',
    sections: {
      clientStatements: [
        { text: 'Let the shop to Mr. Anwar in 2021 at ₹45,000 per month; no rent for six months.', seg: 1 },
        { text: 'Agreement expired in 2022; advance of ₹2 lakh is held.', seg: 3 },
        { text: 'Accepted rent in cash after expiry without issuing receipts.', seg: 5 },
      ],
      advocateDiscussion: [
        { text: 'Tenant may be holding over after expiry.', seg: 4 },
        { text: 'Lack of receipts makes payment history hard to prove.', seg: 6 },
        { text: 'Legal notice for arrears and eviction to be sent.', seg: 9 },
      ],
      keyFacts: [
        { text: 'Monthly rent ₹45,000; six months unpaid (approx. ₹2.7 lakh).', seg: 1 },
        { text: 'Eleven-month agreement expired in 2022; advance ₹2 lakh.', seg: 3 },
      ],
      clientConcerns: [
        { text: 'No receipts for cash rent.', seg: 5 },
        { text: 'Electricity bills are in the tenant\'s name only.', seg: 8 },
      ],
      legalTopics: [
        { text: 'Eviction for non-payment and holding over', seg: 4 },
        { text: 'Adjustment of security advance against arrears', seg: 3 },
      ],
      importantDates: [
        { text: '2021 – shop let to the tenant', seg: 1 },
        { text: '2022 – rental agreement expired', seg: 3 },
      ],
      documents: [
        { text: 'Expired 11-month rental agreement', seg: 3 },
        { text: 'Electricity bills (tenant\'s name)', seg: 7 },
      ],
      names: [{ text: 'Mr. Anwar – tenant', seg: 1 }],
      financial: [
        { text: '₹45,000 monthly rent', seg: 1 },
        { text: '₹2 lakh refundable advance', seg: 3 },
      ],
      contradictions: [
        { text: 'Agreement expired in 2022 but the client continued to accept rent in cash.', seg: 5 },
      ],
      missing: [
        { text: 'Bank/UPI evidence of any rent received after expiry', seg: null },
        { text: 'Exact month from which rent is unpaid', seg: 1 },
      ],
      followUps: [
        { text: 'Has the rent been increased since 2021?', seg: null },
        { text: 'Is the tenant sub-letting the shop?', seg: null },
      ],
      actions: [
        { text: 'Advocate to draft legal notice for arrears and eviction', seg: 9, priority: 'High', dueIn: 4 },
        { text: 'Client to share rental agreement and electricity bills', seg: 7, priority: 'Medium', dueIn: 3 },
      ],
    },
    background: 'Client is a landlord seeking recovery of rent arrears and possession of a commercial shop in T Nagar.',
  },
};

export const topicForCase = (caseType = '') => {
  if (/NI Act/i.test(caseType)) return 'cheque';
  if (/Tenancy|Rent/i.test(caseType)) return 'tenancy';
  return 'property';
};
