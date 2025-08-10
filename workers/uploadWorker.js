// workers/uploadWorker.js
const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');
const { parse } = require('csv-parse'); 
const { connect } = require('../db');
const Agent = require('../models/Agent');
const User = require('../models/User');
const Account = require('../models/Account');
const Lob = require('../models/Lob');
const Carrier = require('../models/Carrier');
const Policy = require('../models/Policy');
const moment = require('moment');

async function run(filePath) {
  await connect();

  const parser = fs.createReadStream(filePath).pipe(parse({
    columns: true,
    skip_empty_lines: true,
    trim: true
  }));

  for await (const record of parser) {
    // Map CSV columns to fields
    const agentName = record.agent;
    let agent = await Agent.findOne({ name: agentName });
    if (!agent) {
      agent = await Agent.create({
        name: agentName,
        producer: record.producer,
        agency_id: record.agency_id,
        csr: record.csr
      });
    }

    // User
    const firstname = record.firstname;
    let user = await User.findOne({ email: record.email }) || await User.findOne({ firstname });
    if (!user) {
      user = await User.create({
        firstname,
        email: record.email,
        gender: record.gender || null,
        dob: record.dob ? new Date(record.dob) : null,
        phone: record.phone,
        address: record.address,
        city: record.city,
        state: record.state,
        zip: record.zip,
        userType: record.userType,
        primary: record.primary,
        applicantId: record['Applicant ID']
      });
    }

    // Account
    let account = await Account.findOne({ account_name: record.account_name });
    if (!account) {
      account = await Account.create({
        account_name: record.account_name,
        account_type: record.account_type,
        phone: record.phone,
        address: record.address,
        city: record.city,
        state: record.state,
        zip: record.zip,
        linkedUser: user._id
      });
    }

    // Lob
    let lob = await Lob.findOne({ category_name: record.category_name });
    if (!lob) {
      lob = await Lob.create({ category_name: record.category_name });
    }

    // Carrier
    let carrier = await Carrier.findOne({ company_name: record.company_name });
    if (!carrier) {
      carrier = await Carrier.create({ company_name: record.company_name });
    }

    // Policy
    const policyExists = await Policy.findOne({ policy_number: record.policy_number });
    if (!policyExists) {
      await Policy.create({
        policy_number: record.policy_number,
        policy_start_date: record.policy_start_date ? new Date(record.policy_start_date) : null,
        policy_end_date: record.policy_end_date ? new Date(record.policy_end_date) : null,
        policy_mode: record.policy_mode,
        premium_amount: Number(record.premium_amount || 0),
        premium_amount_written: Number(record.premium_amount_written || 0),
        policy_type: record.policy_type,
        agent: agent._id,
        account: account._id,
        lob: lob._id,
        carrier: carrier._id,
        user: user._id,
        hasActiveClientPolicy: record.hasActiveClientPolicy === 'true' || record.hasActiveClientPolicy === '1'
      });
    }
  }

  parentPort.postMessage({ status: 'done' });
}

run(workerData.filePath).catch(err => {
  parentPort.postMessage({ status: 'error', error: err.message });
});
