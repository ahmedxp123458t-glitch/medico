import { useState, useEffect, useRef } from "react";
import { ethers } from "ethers";
import "./App.css";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const ABI = [
  "function createRecord(address _patient, string memory _name, uint256 _age, string memory _bloodGroup, string[] memory _allergies) public returns (uint256)",
  "function addPrescription(uint256 _recordId, string memory _prescription) public",
  "function getRecord(uint256 _recordId) public view returns (tuple(uint256 id, string name, uint256 age, string bloodGroup, string[] allergies, string[] prescriptions, address doctor, uint256 timestamp))",
  "function getPatientRecords(address _patient) public view returns (uint256[])",
  "function getRecordCount() public view returns (uint256)",
  "event RecordCreated(uint256 indexed id, address indexed patient, address indexed doctor)",
  "event PrescriptionAdded(uint256 indexed recordId, string prescription)",
];

function TiltCard({ children, className }) {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rx = ((y - cy) / cy) * -12;
    const ry = ((x - cx) / cx) * 12;
    ref.current.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(20px)`;
  };

  const handleMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "perspective(800px) rotateX(0) rotateY(0) translateZ(0)";
  };

  return (
    <div
      ref={ref}
      className={`tilt-card ${className || ""}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
}

function App() {
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState("");
  const [records, setRecords] = useState([]);
  const [patientAddr, setPatientAddr] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [allergies, setAllergies] = useState("");

  useEffect(() => {
    const init = async () => {
      if (window.ethereum) {
        const prov = new ethers.BrowserProvider(window.ethereum);
        setProvider(prov);
        const signer = await prov.getSigner();
        setAccount(await signer.getAddress());
        setContract(new ethers.Contract(CONTRACT_ADDRESS, ABI, signer));
      }
    };
    init();
  }, []);

  const connectWallet = async () => {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      setAccount(accounts[0]);
      const prov = new ethers.BrowserProvider(window.ethereum);
      const signer = await prov.getSigner();
      setContract(new ethers.Contract(CONTRACT_ADDRESS, ABI, signer));
    }
  };

  const createRecord = async (e) => {
    e.preventDefault();
    if (!contract) return;
    const tx = await contract.createRecord(
      patientAddr || account,
      name,
      Number(age),
      bloodGroup,
      allergies.split(",").map((a) => a.trim())
    );
    await tx.wait();
    alert("Record created!");
  };

  const fetchRecords = async () => {
    if (!contract) return;
    const count = await contract.getRecordCount();
    const fetched = [];
    for (let i = 1; i <= Number(count); i++) {
      const rec = await contract.getRecord(i);
      fetched.push(rec);
    }
    setRecords(fetched);
  };

  return (
    <div className="app">
      <div className="bg-sphere s1"></div>
      <div className="bg-sphere s2"></div>
      <div className="bg-sphere s3"></div>

      <header className="header">
        <TiltCard className="header-card">
          <h1>Medico</h1>
          <p>Decentralized Healthcare Records</p>
          {!account ? (
            <button onClick={connectWallet} className="glow-btn">Connect Wallet</button>
          ) : (
            <span className="account">{account.slice(0, 6)}...{account.slice(-4)}</span>
          )}
        </TiltCard>
      </header>

      <main>
        <TiltCard className="card">
          <h2>Create Patient Record</h2>
          <form onSubmit={createRecord}>
            <input placeholder="Patient Address (optional)" value={patientAddr} onChange={(e) => setPatientAddr(e.target.value)} />
            <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input type="number" placeholder="Age" value={age} onChange={(e) => setAge(e.target.value)} required />
            <input placeholder="Blood Group" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} required />
            <input placeholder="Allergies (comma separated)" value={allergies} onChange={(e) => setAllergies(e.target.value)} />
            <button type="submit" className="glow-btn">Create Record</button>
          </form>
        </TiltCard>

        <TiltCard className="card">
          <h2>Records</h2>
          <button onClick={fetchRecords} className="glow-btn">Fetch Records</button>
          <div className="records">
            {records.map((rec) => (
              <div key={rec.id} className="record">
                <p><strong>#{rec.id.toString()}</strong> {rec.name}</p>
                <p>Age: {rec.age.toString()} | Blood: {rec.bloodGroup}</p>
                <p>Doctor: {rec.doctor.slice(0, 6)}...{rec.doctor.slice(-4)}</p>
              </div>
            ))}
          </div>
        </TiltCard>
      </main>
    </div>
  );
}

export default App;
