import "../styles.css";

const SupplementCard = ({ supplement, onDelete, onEdit }) => (
  <div className="card">
    <h3>{supplement.name}</h3>
    <p>{supplement.description}</p>
    <p><strong>Price:</strong> Rs. {supplement.price}</p>
    <p><strong>Stock:</strong> {supplement.stock}</p>
    <button className="button" onClick={onEdit}>Edit</button>
    <button className="button" style={{ marginLeft: "10px", background: "red" }} onClick={() => onDelete(supplement._id)}>Delete</button>
  </div>
);

export default SupplementCard;
