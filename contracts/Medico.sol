// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Medico {
    struct PatientRecord {
        uint256 id;
        string name;
        uint256 age;
        string bloodGroup;
        string[] allergies;
        string[] prescriptions;
        address doctor;
        uint256 timestamp;
    }

    uint256 private _recordCounter;
    mapping(uint256 => PatientRecord) private _records;
    mapping(address => uint256[]) private _patientRecords;

    event RecordCreated(uint256 indexed id, address indexed patient, address indexed doctor);
    event PrescriptionAdded(uint256 indexed recordId, string prescription);

    function createRecord(
        address _patient,
        string memory _name,
        uint256 _age,
        string memory _bloodGroup,
        string[] memory _allergies
    ) public returns (uint256) {
        _recordCounter++;
        PatientRecord storage record = _records[_recordCounter];
        record.id = _recordCounter;
        record.name = _name;
        record.age = _age;
        record.bloodGroup = _bloodGroup;
        record.allergies = _allergies;
        record.doctor = msg.sender;
        record.timestamp = block.timestamp;

        _patientRecords[_patient].push(_recordCounter);
        emit RecordCreated(_recordCounter, _patient, msg.sender);
        return _recordCounter;
    }

    function addPrescription(uint256 _recordId, string memory _prescription) public {
        require(_records[_recordId].id != 0, "Record does not exist");
        require(_records[_recordId].doctor == msg.sender, "Only the doctor can add prescriptions");
        _records[_recordId].prescriptions.push(_prescription);
        emit PrescriptionAdded(_recordId, _prescription);
    }

    function getRecord(uint256 _recordId) public view returns (PatientRecord memory) {
        require(_records[_recordId].id != 0, "Record does not exist");
        return _records[_recordId];
    }

    function getPatientRecords(address _patient) public view returns (uint256[] memory) {
        return _patientRecords[_patient];
    }

    function getRecordCount() public view returns (uint256) {
        return _recordCounter;
    }
}
