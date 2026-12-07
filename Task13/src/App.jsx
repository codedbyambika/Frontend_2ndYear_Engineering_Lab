import React from "react";

// Reusable Product Card Component
function ProductCard(props) {
  return (
    <div className="card">
      <img src={props.image} alt={props.title} />

      <h2>{props.title}</h2>

      <p>{props.description}</p>
    </div>
  );
}

function App() {
  return (
    <div>
      <h1>Our Products</h1>

      <div className="products">
        <ProductCard
          image="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTB7om_aj41kKe77dLNy-d-zcxGZ9K6WR3jcPDYy5w8moW3dTxzY9pxFQM&s=10"
          title="Laptop"
          description="A powerful laptop for everyday work."
        />

        <ProductCard
          image="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcST8GKqMP-Vh4-yPhqN9J-w5b4cq3E6wdEugkcSIaF4oxscbw5EKsWuJ7LB&s=10"
          title="Mobile"
          description="A smartphone with amazing features."
        />

        <ProductCard
          image="https://media.tatacroma.com/Croma%20Assets/Communication/Headphones%20and%20Earphones/Images/316749_0_oPT3hFQDdU.png?updatedAt=1753957654373"
          title="Headphones"
          description="Enjoy high-quality music."
        />
      </div>
    </div>
  );
}

export default App;
