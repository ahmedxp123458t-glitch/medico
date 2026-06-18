const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Medico", function () {
  let medico, owner, addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const Medico = await ethers.getContractFactory("Medico");
    medico = await Medico.deploy();
    await medico.waitForDeployment();
  });

  it("should create a patient record", async function () {
    const tx = await medico.createRecord(addr1.address, "John Doe", 30, "A+", []);
    await tx.wait();
    expect(await medico.getRecordCount()).to.equal(1);
  });

  it("should add a prescription to a record", async function () {
    await medico.createRecord(addr1.address, "John Doe", 30, "A+", []);
    await medico.addPrescription(1, "Paracetamol 500mg");
    const record = await medico.getRecord(1);
    expect(record.prescriptions[0]).to.equal("Paracetamol 500mg");
  });

  it("should return patient records", async function () {
    await medico.createRecord(addr1.address, "John Doe", 30, "A+", []);
    const records = await medico.getPatientRecords(addr1.address);
    expect(records[0]).to.equal(1);
  });
});
