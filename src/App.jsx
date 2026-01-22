import React from 'react';
import Header from './components/Header';
import Controls from './components/Controls';
import Legend from './components/Legend';
import Grid from './components/Grid';
import Stats from './components/Stats';
import InfoPanel from './components/InfoPanel';

const App = () => {
  return (
    <div className="container">
      <Header />
      <Controls />
      <Legend />
      <Grid />
      <Stats />
      <InfoPanel />
    </div>
  );
};

export default App;
