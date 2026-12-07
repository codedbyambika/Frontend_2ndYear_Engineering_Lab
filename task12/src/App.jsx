function HelloWorld() {
  return <h1>Hello World!</h1>;
}

function App() {
  const name = "Ambika Bindal";
  const age = 20;

  return (
    <div>
      <HelloWorld />

      <h2>Welcome to React</h2>

      <p>My name is {name}</p>
      <p>My age is {age}</p>

      <p>Sum of 10 and 20 is {10 + 20}</p>
    </div>
  );
}

export default App;
