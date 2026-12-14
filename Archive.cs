namespace RatiKotchuashvili_Portfolio;

public static partial class Catalog
{
    private static Project Earlier(string slug, string name, string repo, string description, string stack,
        string revision, string date, string image, string secondImage, string[] features, string[] setup) =>
        new(slug, name, repo, description, stack, $"{date} · {revision[..7]}",
            features, setup, [new($"archive/{slug}.png", image), new($"archive/{slug}-2.png", secondImage)],
            Revision: revision);

    public static readonly Project[] Archive =
    [
        Earlier("quiet-paw", "Quiet Paw", "satesto",
            "A multilingual service website for pet memorial care.", "Next.js · TypeScript", "ea7b1628d5a205e58fabea6aa7ad032b2186d4aa", "Aug 2026",
            "Quiet Paw homepage in English", "Service packages with sample prices",
            ["Compare three service packages and estimate a price.", "Switch between Georgian, Russian and English.", "Choose a location on the map for a service request."],
            ["Install Node.js and open the project in a terminal.", "Run npm install, then npm run dev. Open the local address shown in the terminal."]),

        Earlier("portfolio", "Interactive portfolio", "My_Portfolio",
            "An older version of this site. I put my projects on a canvas that rotated as you scrolled.", "Blazor · C# · JavaScript", "e2b457e3531e7d3278f7ff2a9fcd293027b7985d", "May 2026",
            "Original portfolio homepage", "Selected work on the original site",
            ["Explore education and experience through a scroll-controlled canvas.", "Open a label to read more about a skill or project."],
            ["Install the .NET 10 SDK to build the original Blazor WebAssembly site.", "Run dotnet run in the project directory and open the local URL."]),

        Earlier("student-portal", "Student Portal", "Student-Portal-Api",
            "An ASP.NET Core dashboard for student records and subscriptions.", "C# · SQL Server", "a3ff2a488840c96b0d67f6360d8959b2b7910fbe", "Apr 2026",
            "Source • Fetching students in alphabetical order", "Source • Student dashboard view",
            ["Add, edit and remove student records.", "Look up contact details and check subscription status."],
            ["Open the solution with the .NET SDK and configure StudentPortalConnection for a local SQL Server database.", "Run dotnet run and open the Students page. The app creates the database on first launch."]),

        Earlier("oscars", "Movie Oscars API", "MovieOscarsApi",
            "A film archive that ranks movies by Academy Award wins and nominations.", "ASP.NET Core · SQLite", "d2a912ec59af602d95a81617083a8b17fea66842", "Apr 2026",
            "Film archive with sample entries", "Rankings and award totals with sample entries",
            ["Manage films and award records through the API.", "Browse a ranked list and compare nominations, wins and Best Picture results."],
            ["Install the .NET SDK and EF Core tools, then run dotnet ef database update.", "Run dotnet run. Open the homepage for the archive or /swagger for the API."]),

        Earlier("bookstore", "BookStore API", "BookStoreAPI",
            "A small REST API for managing books and genres.", ".NET 10 · EF Core", "6a41b579de97b0e05cb9b21e09f87d26463d3317", "Apr 2026",
            "Source • Reading books with genre details", "Source • Genre endpoints",
            ["Create or edit a book with its author, price and publication date.", "Look up an individual book or browse the genre list."],
            ["Install the .NET 10 SDK and open the BookStore project directory.", "Run dotnet run, then open /books or /genres on the local server."]),

        Earlier("media-catalog", "MediaCatalog", "MediaCatalog-Movie-Book-Library-Web-App-",
            "A joint reading list and watchlist that pulls titles from Open Library and TMDB.", "ASP.NET Core · EF Core", "280ea61d926c9344fbb82fd54bb956cec75562b6", "Mar 2026",
            "Source • Library search form", "Source • Collection totals",
            ["Find a movie or book by title and save it to a personal library.", "Search saved titles and filter by media type."],
            ["Install .NET 10 and EF Core tools. Configure the local database and TMDB API key following the project README.", "Run dotnet ef database update, then dotnet run."]),

        Earlier("rewear", "Rewear", "rewear",
            "A second-hand clothing marketplace with listings, offers and direct messages.", ".NET 8 · PostgreSQL", "df46cf1bcc26d3ff4206e63cf2fa9b60a1a9dab3", "Mar 2026",
            "Rewear marketplace homepage", "Listing details and pricing form",
            ["List clothing by size, brand and condition.", "Save favorites, talk to sellers and keep track of orders."],
            ["Install .NET 8, Node.js 18 or later, and PostgreSQL. Start the local database on port 5432.", "Follow the README’s local configuration, then run start-all.ps1 from the repository root."]),

        Earlier("multitenant", "MultiTenant SaaS", "multitenant-saas-dotnet",
            "An ASP.NET Core starter that gives each workspace its own database.", ".NET 8 · Finbuckle", "cca42359099c985d6d75d6e9e279a01eabe0969a", "Feb 2026",
            "Source • Tenant administration page", "Source • Workspace registration",
            ["Provision a workspace and select a plan during signup.", "Manage tenants through a role-based administration area."],
            ["Install .NET 8 and configure the database connections in MultiTenantSaaS.Web.", "Run dotnet run in that folder and open /Tenants/Signup."]),

        Earlier("snake", "Snake", "Snake_Game-C-",
            "My version of Snake. I added obstacles and bonuses that disappear if you’re too slow.", "C++ · SFML", "eb0abf11d62747c36c9840880444f170577d0221", "Jan 2026",
            "Source • Movement and direction checks", "Source • High score and game clock",
            ["Use WASD to move and collect bonus food before it disappears.", "The game speeds up and saves your highest score locally."],
            ["Set up a C++ compiler and SFML 2.5 or 2.6. Open the GoreliGveliC++ folder.", "Build GoreliGveli.cpp with the SFML graphics, window, system and audio libraries. Supply arial.ttf in the working directory for the score display."]),

        Earlier("selenium", "Selenium browser tests", "davaleba3",
            "Java coursework on browser testing with Selenium and TestNG.", "Java 17 · Selenium", "63ff9a5552dfe7143fed580ad1c1a6829396818d", "Jan 2026",
            "Source • Accepting a browser prompt", "Source • Form field interactions",
            ["Check prompt handling with explicit waits.", "Keep form interactions in reusable page objects and record steps with Allure."],
            ["Install Java 17 and Maven. Import the Maven project into a Java IDE.", "Restore the dependencies and open the TestNG suite in testng.xml."]),

        Earlier("todo", "Task dashboard", "TodoApp",
            "A task manager that brings high-priority work to the top of the list.", ".NET 8 · SQLite", "93ec88ecae4f0bf3c4f72cadaa6cde8779c90f3f", "Jan 2026",
            "Adding a task and choosing its priority", "Source • Reading tasks from the API",
            ["Assign priorities and see urgent tasks first.", "Check the completion count and clear finished tasks together."],
            ["Install the .NET 8 SDK. Run dotnet restore in the project folder.", "Run dotnet run and open the URL printed in the terminal."]),

        Earlier("angular-todo", "Angular To-Do", "angular_ToDo",
            "An Angular task list with category filters and a local JSON server.", "Angular · TypeScript", "31602799e802dc45bb91b530990012a24cbf5690", "Jan 2026",
            "Source • Filtering the task list", "Source • Adding a task with the HTTP service",
            ["Create, edit and complete tasks.", "Filter by label, description or category as you type."],
            ["Install Node.js, open angular-todo and run npm install.", "Run npm run server, then npm start in a second terminal in the same folder."]),

        Earlier("weather-chatbot", "Weather Chatbot", "weather_chatbot",
            "A Java command-line tool that looks up the weather by city.", "Java · Maven", "70b3a912091d42c10b485ef4d333094d00fe13e5", "Jan 2026",
            "Source • City prompt", "Source • Weather lookup and error handling",
            ["Enter another city without restarting the application.", "Get a readable message if the lookup fails."],
            ["Open weather-chatbot as a Maven project in a Java IDE and restore the dependencies.", "Configure the weather service for your own API access and run com.example.WeatherChatbot."]),

        Earlier("mini-blog", "Mini Blog CMS", "mini-blog-cms",
            "A browser-based writing space with local drafts and live preview.", "JavaScript · CSS", "3b045dc724006a5cf21013e0c9f2d2012eddd258", "Jan 2026",
            "Post editor and live preview with sample text", "Editor in dark mode",
            ["Draft, tag and edit posts stored in the browser.", "Preview a post as you type and check its word count and reading time."],
            ["Open the project folder in a local static web server.", "Visit index.html and create a post. Return in the same browser to see your drafts."]),

        Earlier("automation", "Web automation tool", "automation-tool",
            "A command-line Playwright project for checking pages during development.", "Node.js · Playwright", "826427ec6af63e3086223ed1dff559bc595fc826", "Oct 2025",
            "Source • Page title and element counts", "Source • Test reporting",
            ["Check a page title and count the buttons, inputs and links.", "Review screenshots of failed checks in a local reports folder."],
            ["Install Node.js and run npm install, then npx playwright install.", "Run node dynamic-test.js and enter the address of your local site."]),

        Earlier("weather", "Weather App", "weather-app--HTML-CSS-JS-",
            "A multilingual forecast page with weather-dependent backgrounds.", "JavaScript · CSS", "2966021bdf1257b7f57f4523b264976025d890c7", "Oct 2025",
            "City search and unit selector", "Source • Language choices and forecast area",
            ["Search by city and switch between Celsius and Fahrenheit.", "Read the forecast in English, Spanish, French, German or Georgian."],
            ["Open the project folder and configure your own weather provider access in the local copy.", "Serve the folder with a local static web server and open index.html."])
    ];
}
