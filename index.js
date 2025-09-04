// CONSTANTS
const BASE = "https://fsa-puppy-bowl.herokuapp.com/api"
const COHORT = "2506-FTB-CT-WEB-PT";
const RESOURCE = "/players";
const API = `${BASE}/${COHORT}${RESOURCE}`;
// const API = BASE + COHORT;




// STATE
let players = [];
let selectedPlayer = null;



// API FUNCTIONS
async function getPlayers() {
  try {
    const response = await fetch(API);
    const result = await response.json();
    players = result.data.players;
    console.log("Fetched Players:", players);
    render();
  } catch (err) {
    console.error("Failed to fetch players:", err)
  }
}


async function getPlayer(id) {
  try {
    const response = await fetch(`${API}/${id}`); 
    const result = await response.json();
    selectedPlayer = result.data;
    render();
  } catch (err) {
    console.error("Failed to fetch player:", err)
  }
}


async function createPlayer(playerData) {
  try {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(playerData),
    });
    const result = await response.json();
    getPlayers();
  } catch (err) {
    console.error("Failed to create player:", err);
  }
}


async function deletePlayer(id) {
  try {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    players = players.filter(player => player.id !== id);
    selectedPlayer = null;
    render();
  } catch (err) {
    console.error("Failed to delete player:", err);
  }
}




// COMPONENTS
function PlayerListItem(player) {
  const $li = document.createElement("li");

  const $link = document.createElement("a");
  $link.href = "#selected";
  $link.textContent = player.name;

  // Prevent default navigation and trigger getPlayer
  $link.addEventListener("click", (e) => {
    e.preventDefault(); // ← This stops the browser from navigating
    getPlayer(player.id); // ← This safely fetches the player
    console.log("Fetching player:", player.id);
  });

  $li.appendChild($link);
  return $li;
}



function PlayerList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("player-list");
  const $items = players.map(PlayerListItem);
  $ul.replaceChildren(...$items);
  return $ul;
}


function PlayerDetails() {
  const $section = document.createElement("section");
  $section.classList.add("player-details");

  if (!selectedPlayer) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a player to see the details.";
    $section.appendChild($p);
    return $section;
  }
  
console.log(selectedPlayer)
selectedPlayer = selectedPlayer.player
  // INTERNAL NOTES
  // name
  // id
  // breed
  // status
  // image (with alt text of the player's name)
  // team name, if the player has one, or "Unassigned"

  $section.innerHTML = `
    <h3>${selectedPlayer.name} #${selectedPlayer.id}</h3>
    <figure>
      <img alt=${selectedPlayer.name} src=${selectedPlayer.imageUrl} />
    </figure>
    <p><strong>Breed:</strong> ${selectedPlayer.breed}</p>
    <p><strong>Status:</strong> ${selectedPlayer.status}</p>
    <p>${selectedPlayer.teamId}</p>
  `;

  const $deleteBtn = document.createElement("button");
  $deleteBtn.textContent = "Delete Player";
  $deleteBtn.addEventListener("click", () => deletePlayer(selectedPlayer.id));
  $section.appendChild($deleteBtn);

  return $section;
}


function PlayerForm() {
  const $form = document.createElement("form");

  $form.innerHTML = `
    <h2>Invite a Puppy</h2>
    <input name="name" placeholder="Name" required />
    <input name="breed" placeholder="Breed" required />
    <button type="submit">Invite Puppy</button>
  `;

    $form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData($form);
    const newPlayer = {
      name: formData.get("name"),
      breed: formData.get("breed"),
    };
    await createPlayer(newPlayer);
    $form.reset();
  });

  return $form;

}




// RENDER
function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `
    <h1>Puppy Bowl</h1>
    <main>
      <section>
        <h2>Roster of Puppies</h2>
        <div id="player-list"></div>
      </section>
      <section id="selected">
        <h2>Puppy Details</h2>
        <div id="player-details"></div>
      </section>
      <section>
        <h2>Invite New Puppy</h2>
        <div id="player-form"></div>
      </section>
    </main>
  `;

  document.querySelector("#player-list").replaceWith(PlayerList());
  document.querySelector("#player-details").replaceWith(PlayerDetails());
  document.querySelector("#player-form").replaceWith(PlayerForm());
}


// INIT
getPlayers();

