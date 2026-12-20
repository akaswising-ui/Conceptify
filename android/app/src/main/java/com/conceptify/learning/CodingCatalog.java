package com.conceptify.learning;

final class CodingCatalog {
    static final String[] ROADMAPS = {
            "All tracks", "Frontend Developer", "Backend Developer", "Full Stack Developer",
            "Data & AI", "Systems Programming", "Mobile Development", "DevOps & Cloud"
    };

    static final class Track {
        final String id;
        final String name;
        final String category;
        final String description;
        final String[] lessonTitles;
        final String[] concepts;
        final String[] tasks;
        final String[] starterCode;
        final String[] requiredTokens;
        final String[] hints;

        Track(String id, String name, String category, String description,
              String[] lessonTitles, String[] concepts, String[] tasks,
              String[] starterCode, String[] requiredTokens, String[] hints) {
            this.id = id;
            this.name = name;
            this.category = category;
            this.description = description;
            this.lessonTitles = lessonTitles;
            this.concepts = concepts;
            this.tasks = tasks;
            this.starterCode = starterCode;
            this.requiredTokens = requiredTokens;
            this.hints = hints;
        }
    }

    private static final String[] THREE_LESSON_TITLES = {
            "First output", "Control the flow", "Build a reusable solution"
    };

    private static final Track[] TRACKS = {
            new Track("python", "Python", "Programming language",
                    "Readable syntax for automation, data, web backends and AI prototypes.",
                    THREE_LESSON_TITLES,
                    new String[]{"Programs send instructions to the interpreter. print() displays a value.",
                            "A loop repeats a block for each item in a sequence.",
                            "A function groups reusable instructions and can return a result."},
                    new String[]{"Display the text Hello, Conceptify! using print().",
                            "Use a for loop to display the numbers 0, 1 and 2.",
                            "Create a function named square that returns value multiplied by itself."},
                    new String[]{"print(\"Hello, Conceptify!\")",
                            "for number in range(3):\n    print(number)",
                            "def square(value):\n    return value * value\n\nprint(square(4))"},
                    new String[]{"print(", "for number", "def square"},
                    new String[]{"Use the built-in print function and keep the text inside matching quotes.",
                            "Python uses a colon after the for statement; indent the loop body.",
                            "Define the function with def, then return the multiplication result."}),

            new Track("javascript", "JavaScript", "Programming language",
                    "Browser and server-side language for interactive web applications.",
                    THREE_LESSON_TITLES,
                    new String[]{"console.log() writes a value to the developer console.",
                            "A for loop repeats code while its condition remains true.",
                            "A function packages reusable logic and can return a value."},
                    new String[]{"Print Hello, Conceptify! with console.log().",
                            "Write a for loop that counts from 0 to 2.",
                            "Create a function named square that returns value multiplied by itself."},
                    new String[]{"console.log(\"Hello, Conceptify!\");",
                            "for (let i = 0; i < 3; i++) {\n  console.log(i);\n}",
                            "function square(value) {\n  return value * value;\n}\nconsole.log(square(4));"},
                    new String[]{"console.log(", "for (let", "function square"},
                    new String[]{"Use console.log() and close the call with a parenthesis.",
                            "Initialise a counter, set a condition, and increment it on each pass.",
                            "Use the function keyword and return the multiplication result."}),

            new Track("typescript", "TypeScript", "Programming language",
                    "Typed JavaScript for larger applications, APIs and maintainable frontends.",
                    THREE_LESSON_TITLES,
                    new String[]{"A type annotation documents the kind of value a variable stores.",
                            "A typed function declares the types of its parameters and result.",
                            "An interface describes the shape of an object."},
                    new String[]{"Declare learner as a string and print it.",
                            "Write a typed function that doubles a number.",
                            "Create an interface named Learner with a name string property."},
                    new String[]{"const learner: string = \"Ada\";\nconsole.log(learner);",
                            "function double(value: number): number {\n  return value * 2;\n}",
                            "interface Learner {\n  name: string;\n}\nconst student: Learner = { name: \"Ada\" };"},
                    new String[]{": string", "value: number", "interface Learner"},
                    new String[]{"Add : string after the variable name before assigning the text.",
                            "Type the parameter as number and the returned result as number.",
                            "An interface body uses braces and lists the object's property types."}),

            new Track("html", "HTML", "Web technology",
                    "The semantic structure and content layer of a web page.",
                    THREE_LESSON_TITLES,
                    new String[]{"Elements use tags to mark headings, paragraphs and other content.",
                            "Links use the anchor element and an href destination.",
                            "Forms collect user input using labels and controls."},
                    new String[]{"Add a page heading with the text Welcome to Conceptify.",
                            "Create a link to https://example.com with the label Open site.",
                            "Create a labelled text input for a learner name."},
                    new String[]{"<!doctype html>\n<h1>Welcome to Conceptify</h1>",
                            "<a href=\"https://example.com\">Open site</a>",
                            "<label for=\"learner\">Name</label>\n<input id=\"learner\" type=\"text\">"},
                    new String[]{"<h1>", "href=", "<input"},
                    new String[]{"Use an opening h1 tag, the heading text and a closing h1 tag.",
                            "The href attribute contains the destination URL.",
                            "Connect the label's for attribute to the input's id."}),

            new Track("css", "CSS", "Web technology",
                    "Styles layouts, typography, responsive pages and animations.",
                    THREE_LESSON_TITLES,
                    new String[]{"A selector chooses which HTML elements receive a style.",
                            "The box model controls spacing with padding and margin.",
                            "Flexbox aligns and distributes items along an axis."},
                    new String[]{"Set the text colour of .card to cyan.",
                            "Add 16 pixels of padding to .card.",
                            "Use flex display and centre items horizontally."},
                    new String[]{".card {\n  color: #00e5ff;\n}",
                            ".card {\n  padding: 16px;\n}",
                            ".row {\n  display: flex;\n  justify-content: center;\n}"},
                    new String[]{"color:", "padding:", "display: flex"},
                    new String[]{"Put the color property inside the .card rule.",
                            "Padding creates space inside an element's border.",
                            "Set display to flex, then choose a justification rule."}),

            new Track("php", "PHP", "Programming language",
                    "Server-side scripting commonly used for web backends and APIs.",
                    THREE_LESSON_TITLES,
                    new String[]{"echo writes text to the response output.",
                            "Variables begin with a dollar sign and can store values.",
                            "Associative arrays store values under named keys."},
                    new String[]{"Output Hello, Conceptify! with echo.",
                            "Create a variable named learner with the value Ada.",
                            "Create an associative array with a name key."},
                    new String[]{"<?php\necho \"Hello, Conceptify!\";",
                            "<?php\n$learner = \"Ada\";\necho $learner;",
                            "<?php\n$profile = [\"name\" => \"Ada\"];\necho $profile[\"name\"];"},
                    new String[]{"echo ", "$learner", "=>"},
                    new String[]{"Use echo followed by a quoted string and a semicolon.",
                            "Start the variable name with $ and assign the string value.",
                            "Associative array entries use the => key-value operator."}),

            new Track("ruby", "Ruby", "Programming language",
                    "Expressive language for scripting, automation and web applications.",
                    THREE_LESSON_TITLES,
                    new String[]{"puts prints text followed by a new line.",
                            "An each block iterates over collection elements.",
                            "A method defines reusable behaviour."},
                    new String[]{"Print Hello, Conceptify! with puts.",
                            "Iterate through the numbers 1, 2 and 3 with each.",
                            "Define a method named square that returns a value squared."},
                    new String[]{"puts \"Hello, Conceptify!\"",
                            "[1, 2, 3].each do |number|\n  puts number\nend",
                            "def square(value)\n  value * value\nend\nputs square(4)"},
                    new String[]{"puts ", ".each do", "def square"},
                    new String[]{"puts is the simplest way to print a line in Ruby.",
                            "The block variable is between vertical bars; close the block with end.",
                            "Define the method with def and close it with end."}),

            new Track("lua", "Lua", "Programming language",
                    "Lightweight scripting language used in games, embedded tools and automation.",
                    THREE_LESSON_TITLES,
                    new String[]{"print() displays text or values.",
                            "Numeric for loops count over a defined range.",
                            "Functions can accept parameters and return results."},
                    new String[]{"Print Hello, Conceptify!.",
                            "Loop from 1 through 3 and print each number.",
                            "Create a square function that returns value times value."},
                    new String[]{"print(\"Hello, Conceptify!\")",
                            "for number = 1, 3 do\n  print(number)\nend",
                            "function square(value)\n  return value * value\nend\nprint(square(4))"},
                    new String[]{"print(", "for number", "function square"},
                    new String[]{"Call print with the message inside parentheses.",
                            "Lua numeric loops use start, end and do, then end.",
                            "Use function, return and end to define the reusable operation."}),

            new Track("c", "C", "Systems programming",
                    "Procedural systems language for operating systems and embedded software.",
                    THREE_LESSON_TITLES,
                    new String[]{"main is the program entry point; printf writes formatted output.",
                            "A for loop repeats a statement using an index.",
                            "A function can return a computed integer result."},
                    new String[]{"Write a main function that prints a greeting.",
                            "Use a for loop to count from 0 to 2.",
                            "Write a function that returns the square of an integer."},
                    new String[]{"#include <stdio.h>\nint main(void) {\n  printf(\"Hello, Conceptify!\\n\");\n  return 0;\n}",
                            "#include <stdio.h>\nint main(void) {\n  for (int i = 0; i < 3; i++) printf(\"%d\\n\", i);\n  return 0;\n}",
                            "int square(int value) { return value * value; }\nint main(void) { return square(4) == 16 ? 0 : 1; }"},
                    new String[]{"printf(", "for (int", "int square"},
                    new String[]{"Include stdio.h and call printf from main.",
                            "Initialise i, set the loop condition and increment i.",
                            "Declare an integer function and return value multiplied by itself."}),

            new Track("cpp", "C++", "Systems programming",
                    "Compiled language for games, high-performance software and native systems.",
                    THREE_LESSON_TITLES,
                    new String[]{"iostream and std::cout provide standard output.",
                            "Range-based loops traverse collections safely.",
                            "Functions can return values and use const references."},
                    new String[]{"Write main and print a greeting with std::cout.",
                            "Loop through a vector of three numbers.",
                            "Create a square function that returns an integer."},
                    new String[]{"#include <iostream>\nint main() {\n  std::cout << \"Hello, Conceptify!\\n\";\n  return 0;\n}",
                            "#include <iostream>\n#include <vector>\nint main() {\n  std::vector<int> values{1, 2, 3};\n  for (int value : values) std::cout << value;\n  return 0;\n}",
                            "int square(int value) { return value * value; }\nint main() { return square(4) == 16 ? 0 : 1; }"},
                    new String[]{"std::cout", "for (int value", "int square"},
                    new String[]{"Use std::cout with the stream insertion operator <<.",
                            "A range-based for loop declares the element and collection.",
                            "Return the product of the argument with itself."}),

            new Track("csharp", "C#", "Programming language",
                    "Modern .NET language for services, desktop apps and games.",
                    THREE_LESSON_TITLES,
                    new String[]{"Console.WriteLine displays a line of text.",
                            "A foreach loop visits each item in a collection.",
                            "A method groups logic into a named reusable operation."},
                    new String[]{"Print a greeting from Main.",
                            "Use foreach to display three names.",
                            "Create a static method named Square."},
                    new String[]{"using System;\nclass Program {\n  static void Main() { Console.WriteLine(\"Hello, Conceptify!\"); }\n}",
                            "using System;\nclass Program {\n  static void Main() {\n    string[] names = { \"Ada\", \"Linus\", \"Grace\" };\n    foreach (string name in names) Console.WriteLine(name);\n  }\n}",
                            "class Program {\n  static int Square(int value) { return value * value; }\n  static void Main() { Console.WriteLine(Square(4)); }\n}"},
                    new String[]{"Console.WriteLine", "foreach", "static int Square"},
                    new String[]{"Call Console.WriteLine inside the Main method.",
                            "Declare the item type and name after foreach, then use in.",
                            "Declare a static int method and return value multiplied by itself."}),

            new Track("java", "Java", "Programming language",
                    "Object-oriented language for Android apps, backend systems and enterprise software.",
                    THREE_LESSON_TITLES,
                    new String[]{"The main method is the Java application entry point.",
                            "A for loop repeats a block with an initial value and condition.",
                            "A method returns a value to the code that called it."},
                    new String[]{"Create a Main class and print a greeting.",
                            "Use a for loop to print the numbers 0 to 2.",
                            "Create a static square method and print its result."},
                    new String[]{"public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello, Conceptify!\");\n  }\n}",
                            "public class Main {\n  public static void main(String[] args) {\n    for (int i = 0; i < 3; i++) System.out.println(i);\n  }\n}",
                            "public class Main {\n  static int square(int value) { return value * value; }\n  public static void main(String[] args) { System.out.println(square(4)); }\n}"},
                    new String[]{"System.out.println", "for (int", "static int square"},
                    new String[]{"Put System.out.println inside public static void main.",
                            "Use int i = 0, the i < 3 condition and i++.",
                            "Declare a static int method, return the product, then call it from main."}),

            new Track("go", "Go (Golang)", "Programming language",
                    "Compiled language for cloud services, networking and concurrent backends.",
                    THREE_LESSON_TITLES,
                    new String[]{"A Go program starts in package main and func main.",
                            "A range loop iterates through a collection.",
                            "A function declares its return type after the parameters."},
                    new String[]{"Print a greeting using fmt.Println.",
                            "Use range to visit three numbers in a slice.",
                            "Create a square function returning an int."},
                    new String[]{"package main\nimport \"fmt\"\nfunc main() { fmt.Println(\"Hello, Conceptify!\") }",
                            "package main\nimport \"fmt\"\nfunc main() { values := []int{1, 2, 3}; for _, value := range values { fmt.Println(value) } }",
                            "package main\nfunc square(value int) int { return value * value }\nfunc main() { _ = square(4) }"},
                    new String[]{"fmt.Println", "range values", "func square"},
                    new String[]{"Import fmt and call fmt.Println from func main.",
                            "Use for with range to read each element in the slice.",
                            "Write func square(value int) int and return value * value."}),

            new Track("rust", "Rust", "Systems programming",
                    "Memory-safe systems language using ownership, borrowing and explicit types.",
                    THREE_LESSON_TITLES,
                    new String[]{"fn main is the Rust program entry point; println! prints text.",
                            "A for loop iterates over a range.",
                            "A function declares parameter and return types."},
                    new String[]{"Print a greeting from fn main.",
                            "Use a for loop over 0..3.",
                            "Create a square function that returns an i32."},
                    new String[]{"fn main() {\n    println!(\"Hello, Conceptify!\");\n}",
                            "fn main() {\n    for number in 0..3 { println!(\"{}\", number); }\n}",
                            "fn square(value: i32) -> i32 { value * value }\nfn main() { println!(\"{}\", square(4)); }"},
                    new String[]{"println!", "for number", "fn square"},
                    new String[]{"Use the println! macro inside fn main.",
                            "The range 0..3 includes 0, 1 and 2; put the body inside braces.",
                            "Declare an i32 parameter and return type, then return the product."}),

            new Track("swift", "Swift", "Mobile development",
                    "Apple platform language for iOS, macOS and native applications.",
                    THREE_LESSON_TITLES,
                    new String[]{"print() writes text to the debug console.",
                            "A for-in loop visits every value in a sequence.",
                            "A function declares parameters and a return type."},
                    new String[]{"Print a greeting.",
                            "Use a for-in loop over the numbers 1, 2 and 3.",
                            "Write a function that returns the square of an integer."},
                    new String[]{"print(\"Hello, Conceptify!\")",
                            "for number in [1, 2, 3] {\n    print(number)\n}",
                            "func square(_ value: Int) -> Int {\n    return value * value\n}\nprint(square(4))"},
                    new String[]{"print(", "for number", "func square"},
                    new String[]{"Use print with a string literal.",
                            "The for-in loop binds each array item to number.",
                            "Use Int for the parameter and return type."}),

            new Track("dart", "Dart", "Mobile development",
                    "Language for Flutter apps, web and cross-platform client software.",
                    THREE_LESSON_TITLES,
                    new String[]{"void main is the Dart application entry point.",
                            "A for loop repeats code while a condition remains true.",
                            "Functions can declare their result type."},
                    new String[]{"Print a greeting from main.",
                            "Use a for loop to print 0, 1 and 2.",
                            "Write an int function named square."},
                    new String[]{"void main() {\n  print('Hello, Conceptify!');\n}",
                            "void main() {\n  for (var i = 0; i < 3; i++) { print(i); }\n}",
                            "int square(int value) => value * value;\nvoid main() { print(square(4)); }"},
                    new String[]{"print(", "for (var", "int square"},
                    new String[]{"Call print inside the main function.",
                            "Declare a counter, check i < 3 and increment it.",
                            "Use an expression-bodied function with the int return type."}),

            new Track("sql", "SQL", "Data technology",
                    "Query relational databases, filter records and combine tables.",
                    THREE_LESSON_TITLES,
                    new String[]{"SELECT retrieves columns from a table.",
                            "WHERE filters rows using a condition.",
                            "GROUP BY combines rows for aggregate calculations."},
                    new String[]{"Select all columns from a table named learners.",
                            "Filter learners whose score is greater than 80.",
                            "Count learners grouped by their class."},
                    new String[]{"SELECT * FROM learners;",
                            "SELECT name, score FROM learners WHERE score > 80;",
                            "SELECT class, COUNT(*) FROM learners GROUP BY class;"},
                    new String[]{"SELECT", "WHERE", "GROUP BY"},
                    new String[]{"Start with SELECT and name the source table after FROM.",
                            "Add a WHERE condition after the table name.",
                            "Use COUNT(*) and group the results by class."}),

            new Track("r", "R", "Data technology",
                    "Statistical computing, data analysis and visualisation language.",
                    THREE_LESSON_TITLES,
                    new String[]{"R vectors hold a sequence of values.",
                            "mean() calculates the arithmetic average.",
                            "A data frame stores named columns of related observations."},
                    new String[]{"Create a numeric vector named scores.",
                            "Calculate the mean of scores.",
                            "Create a data frame with name and score columns."},
                    new String[]{"scores <- c(70, 80, 90)",
                            "scores <- c(70, 80, 90)\nmean(scores)",
                            "students <- data.frame(name = c(\"Ada\", \"Grace\"), score = c(90, 95))"},
                    new String[]{"<- c(", "mean(", "data.frame("},
                    new String[]{"Use c() to combine values and assign them with <-.",
                            "Pass the scores vector into mean().",
                            "Use data.frame() and provide matching-length named columns."}),

            new Track("bash", "Bash / Terminal", "Developer tooling",
                    "Shell commands for automation, scripts and command-line workflows.",
                    THREE_LESSON_TITLES,
                    new String[]{"echo writes text to the terminal.",
                            "Variables store values and are expanded with a dollar sign.",
                            "A for loop repeats commands for each item."},
                    new String[]{"Print Hello, Conceptify! using echo.",
                            "Store Ada in a variable named learner and print it.",
                            "Loop through three names and print each one."},
                    new String[]{"echo \"Hello, Conceptify!\"",
                            "learner=\"Ada\"\necho \"$learner\"",
                            "for name in Ada Grace Linus; do\n  echo \"$name\"\ndone"},
                    new String[]{"echo ", "learner=", "for name"},
                    new String[]{"Use echo followed by the text you want in the terminal.",
                            "Assign without spaces around = and expand the value with $.",
                            "Start the loop with for and close it with done."}),

            new Track("prompt", "AI Prompt Engineering", "AI & productivity",
                    "Design clear instructions, context, constraints and output formats for AI tools.",
                    THREE_LESSON_TITLES,
                    new String[]{"A role tells an AI system which perspective or task to adopt.",
                            "Context and constraints narrow the scope of an answer.",
                            "An output schema makes a response easier to validate."},
                    new String[]{"Write a prompt with an explicit Role field.",
                            "Add Context and Constraints fields to a prompt.",
                            "Specify an Output format field and a success criterion."},
                    new String[]{"Role: You are a patient programming tutor.",
                            "Role: Tutor\nContext: The learner is new to loops.\nConstraints: Explain one step at a time.",
                            "Role: Code reviewer\nOutput format: Findings, severity, fix\nSuccess criterion: Every finding has a reproducible example."},
                    new String[]{"Role:", "Constraints:", "Output format:"},
                    new String[]{"Start by stating the role and the task the assistant should perform.",
                            "Provide learner context and write clear constraints.",
                            "Specify the exact structure and measurable completion condition."}),

            new Track("git", "Git", "Developer tooling",
                    "Version control for commits, branches, collaboration and code history.",
                    THREE_LESSON_TITLES,
                    new String[]{"git status shows the working tree state.",
                            "git add stages selected files for a commit.",
                            "git commit records the staged snapshot with a message."},
                    new String[]{"Run the command that checks repository status.",
                            "Stage a file named Main.java.",
                            "Create a commit with a descriptive message."},
                    new String[]{"git status",
                            "git add Main.java",
                            "git add Main.java\ngit commit -m \"Add Main lesson\""},
                    new String[]{"git status", "git add", "git commit -m"},
                    new String[]{"Use git status to see staged and unstaged changes.",
                            "Use git add followed by the file path.",
                            "Stage the file, then commit with the -m message option."}),

            new Track("linux", "Linux", "Developer tooling",
                    "Navigate files, inspect processes and understand a Linux environment.",
                    THREE_LESSON_TITLES,
                    new String[]{"pwd prints the current working directory.",
                            "ls lists files and directories.",
                            "mkdir creates a new directory."},
                    new String[]{"Print the current directory.",
                            "List files, including hidden entries.",
                            "Create a directory named projects."},
                    new String[]{"pwd",
                            "ls -la",
                            "mkdir projects"},
                    new String[]{"pwd", "ls -la", "mkdir"},
                    new String[]{"The pwd command has no required argument.",
                            "Use -la to include hidden files and detailed information.",
                            "Pass the new directory name to mkdir."}),

            new Track("docker", "Docker", "DevOps & cloud",
                    "Package applications and dependencies into reproducible containers.",
                    THREE_LESSON_TITLES,
                    new String[]{"FROM selects the base image for a Docker build.",
                            "WORKDIR sets the working directory inside the image.",
                            "COPY adds project files to the image."},
                    new String[]{"Choose a small Python base image.",
                            "Set /app as the container working directory.",
                            "Copy the current project into /app."},
                    new String[]{"FROM python:3.12-slim",
                            "FROM python:3.12-slim\nWORKDIR /app",
                            "FROM python:3.12-slim\nWORKDIR /app\nCOPY . /app"},
                    new String[]{"FROM ", "WORKDIR", "COPY ."},
                    new String[]{"Dockerfiles begin by selecting a base image with FROM.",
                            "Add WORKDIR /app on its own line.",
                            "Use COPY with the source and destination paths."}),

            new Track("math", "Math for Programmers", "Core foundations",
                    "Practise arithmetic, algebra, logic and functions used in software.",
                    THREE_LESSON_TITLES,
                    new String[]{"An expression combines numbers and operators into a value.",
                            "Variables represent values that can change or be unknown.",
                            "A function maps an input to an output."},
                    new String[]{"Write the expression for 2 multiplied by 3.",
                            "Solve 5x = 20 by isolating x.",
                            "Define f(x) = x × x and calculate f(4)."},
                    new String[]{"2 * 3",
                            "5 * x = 20\nx = 20 / 5",
                            "f(x) = x * x\nf(4) = 4 * 4 = 16"},
                    new String[]{"2 * 3", "20 / 5", "f(4)"},
                    new String[]{"The multiplication operator is *.",
                            "Divide both sides by 5 to isolate x.",
                            "Substitute 4 for x in the function rule."}),

            new Track("physics", "Physics for Computing", "Core foundations",
                    "Explore motion, forces, electricity and physical principles behind computing.",
                    THREE_LESSON_TITLES,
                    new String[]{"A physical quantity has a numerical value and a unit.",
                            "Newton's second law relates force, mass and acceleration.",
                            "Electrical power is the product of voltage and current."},
                    new String[]{"Write the relationship between force, mass and acceleration.",
                            "Calculate force when mass is 2 kg and acceleration is 3 m/s².",
                            "Write the formula for electrical power."},
                    new String[]{"F = m * a",
                            "m = 2\na = 3\nF = m * a = 6 N",
                            "P = V * I"},
                    new String[]{"F = m * a", "F = m * a = 6", "P = V * I"},
                    new String[]{"Newton's second law is commonly written as F = m × a.",
                            "Substitute 2 for mass and 3 for acceleration, then multiply.",
                            "Power equals voltage multiplied by current."})
    };

    private CodingCatalog() { }

    static int size() { return TRACKS.length; }

    static Track at(int index) {
        return TRACKS[Math.max(0, Math.min(index, TRACKS.length - 1))];
    }

    static Track byId(String id) {
        for (Track track : TRACKS) if (track.id.equals(id)) return track;
        return TRACKS[0];
    }

    static int indexOf(String id) {
        for (int index = 0; index < TRACKS.length; index++) {
            if (TRACKS[index].id.equals(id)) return index;
        }
        return 0;
    }

    static Track[] forRoadmap(String roadmap) {
        java.util.ArrayList<Track> result = new java.util.ArrayList<>();
        for (Track track : TRACKS) {
            if ("All tracks".equals(roadmap) || matchesRoadmap(track.id, roadmap)) result.add(track);
        }
        return result.toArray(new Track[0]);
    }

    static boolean matchesRoadmap(String id, String roadmap) {
        switch (roadmap) {
            case "Frontend Developer":
                return contains(id, "html", "css", "javascript", "typescript");
            case "Backend Developer":
                return contains(id, "python", "javascript", "typescript", "php", "ruby", "java", "go", "sql", "csharp");
            case "Full Stack Developer":
                return contains(id, "html", "css", "javascript", "typescript", "python", "java", "php", "sql");
            case "Data & AI":
                return contains(id, "python", "r", "sql", "prompt", "math", "physics");
            case "Systems Programming":
                return contains(id, "c", "cpp", "csharp", "rust", "go", "lua");
            case "Mobile Development":
                return contains(id, "java", "swift", "dart");
            case "DevOps & Cloud":
                return contains(id, "bash", "git", "linux", "docker", "go");
            default:
                return false;
        }
    }

    private static boolean contains(String id, String... values) {
        for (String value : values) if (value.equals(id)) return true;
        return false;
    }

    static int indexOf(Track[] tracks, String id) {
        for (int index = 0; index < tracks.length; index++) {
            if (tracks[index].id.equals(id)) return index;
        }
        return 0;
    }

    static boolean balancedDelimiters(String source) {
        if (source == null || source.trim().isEmpty()) return false;
        java.util.ArrayDeque<Character> stack = new java.util.ArrayDeque<>();
        char quote = 0;
        boolean escaped = false;
        for (int index = 0; index < source.length(); index++) {
            char current = source.charAt(index);
            if (quote != 0) {
                if (escaped) escaped = false;
                else if (current == '\\') escaped = true;
                else if (current == quote) quote = 0;
                continue;
            }
            if (current == '"' || current == '\'' || current == '`') {
                quote = current;
                continue;
            }
            if (current == '(' || current == '{' || current == '[') stack.push(current);
            else if (current == ')' || current == '}' || current == ']') {
                if (stack.isEmpty()) return false;
                char opening = stack.pop();
                if ((current == ')' && opening != '(')
                        || (current == '}' && opening != '{')
                        || (current == ']' && opening != '[')) return false;
            }
        }
        return quote == 0 && stack.isEmpty();
    }

    static final class QuickCheck {
        final String question;
        final String[] options;
        final int answerIndex;
        final String explanation;

        QuickCheck(String question, String[] options, int answerIndex, String explanation) {
            this.question = question;
            this.options = options;
            this.answerIndex = answerIndex;
            this.explanation = explanation;
        }
    }

    static int lessonCount() { return 6; }

    static String lessonTitle(Track track, int lesson) {
        if (lesson < 3) return track.lessonTitles[Math.max(0, lesson)];
        if ("Web technology".equals(track.category)) {
            return new String[]{"Forms & accessibility", "Responsive design checks", "Build a small web experience"}[lesson - 3];
        }
        if ("Data technology".equals(track.category)) {
            return new String[]{"Data quality & filters", "Aggregation & validation", "Build a data report"}[lesson - 3];
        }
        if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) {
            return new String[]{"Debug command workflows", "Test repeatable changes", "Build a reliable workflow"}[lesson - 3];
        }
        if ("AI & productivity".equals(track.category)) {
            return new String[]{"Prompt constraints & examples", "Evaluate and improve output", "Design a complete prompt"}[lesson - 3];
        }
        if ("Core foundations".equals(track.category)) {
            return new String[]{"Break down multi-step problems", "Check calculations & units", "Apply the concept"}[lesson - 3];
        }
        return new String[]{"Debugging & error handling", "Testing & edge cases", "Build a mini-project"}[lesson - 3];
    }

    static String lessonConcept(Track track, int lesson) {
        if (lesson < 3) return track.concepts[Math.max(0, lesson)];
        switch (lesson) {
            case 3:
                if ("Web technology".equals(track.category)) return "Check how people use the interface: labels, keyboard focus, layout breakpoints and browser feedback.";
                if ("Data technology".equals(track.category)) return "Unexpected results often come from missing values, incorrect types or filters that do not match the question.";
                if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) return "A useful debugging process reproduces the issue, reads the exact command output and changes one thing at a time.";
                if ("AI & productivity".equals(track.category)) return "Constraints and examples reduce ambiguity. State the boundaries, audience and examples that define a good result.";
                if ("Core foundations".equals(track.category)) return "Separate a multi-step problem into known values, a suitable rule, calculations and a final check.";
                return "Reproduce the problem, read the first useful error and isolate one cause before changing code.";
            case 4:
                if ("Web technology".equals(track.category)) return "Test narrow and wide screens, keyboard operation, labels and readable contrast before calling a page finished.";
                if ("Data technology".equals(track.category)) return "Check empty results, duplicates, missing values and boundary conditions before trusting a summary.";
                if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) return "A repeatable workflow should be safe to run again and should verify its result.";
                if ("AI & productivity".equals(track.category)) return "Evaluate output against explicit criteria, check factual claims and revise the prompt when the result misses its goal.";
                if ("Core foundations".equals(track.category)) return "Use estimates, units and boundary values to find calculation errors before accepting a result.";
                return "Tests compare actual behaviour with expected behaviour. Include normal inputs and edge cases.";
            default:
                if ("Web technology".equals(track.category)) return "Combine semantic structure, responsive styling and accessible controls into one small page.";
                if ("Data technology".equals(track.category)) return "A useful report states the question, selects relevant data, applies a clear calculation and explains the result.";
                if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) return "A small reliable workflow has clear steps, versioned configuration and a verification check.";
                if ("AI & productivity".equals(track.category)) return "A complete prompt has a goal, relevant context, constraints, output format and an evaluation checklist.";
                if ("Core foundations".equals(track.category)) return "A complete solution explains the assumptions, method, answer and a reasonableness check.";
                return "A mini-project combines a clear goal, small reusable parts, tests and a short explanation.";
        }
    }

    static String lessonTask(Track track, int lesson) {
        if (lesson < 3) return track.tasks[Math.max(0, lesson)];
        switch (lesson) {
            case 3:
                if ("Web technology".equals(track.category)) return "Review a form or page in " + track.name + ". Identify the accessibility or layout check that should happen first.";
                if ("Data technology".equals(track.category)) return "A result from " + track.name + " looks wrong. Choose the first data-quality check before changing the calculation.";
                if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) return "A " + track.name + " command or workflow fails. Choose a repeatable debugging step.";
                if ("AI & productivity".equals(track.category)) return "Improve a prompt for " + track.name + " by making the task and its constraints specific.";
                if ("Core foundations".equals(track.category)) return "Break a " + track.name + " problem into known values, an unknown and a check.";
                return "A " + track.name + " program produces an unexpected result. Choose the best first debugging action.";
            case 4:
                if ("Web technology".equals(track.category)) return "Choose the most important test for a responsive and accessible " + track.name + " feature.";
                if ("Data technology".equals(track.category)) return "Choose the edge case that should be checked before publishing a " + track.name + " result.";
                if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) return "Choose a verification step that makes a " + track.name + " workflow safer to repeat.";
                if ("AI & productivity".equals(track.category)) return "Select the best way to evaluate a response generated from a " + track.name + " prompt.";
                if ("Core foundations".equals(track.category)) return "Choose a check that can reveal an error in a " + track.name + " calculation.";
                return "Choose a useful test case for a small " + track.name + " function.";
            default:
                if ("Web technology".equals(track.category)) return "Plan a small " + track.name + " page using clear structure, responsive layout and accessible controls.";
                if ("Data technology".equals(track.category)) return "Plan a small " + track.name + " report with a question, a filter, a summary and a validation step.";
                if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) return "Plan a repeatable " + track.name + " workflow with version control and a final check.";
                if ("AI & productivity".equals(track.category)) return "Design a complete prompt that another learner could reuse and evaluate.";
                if ("Core foundations".equals(track.category)) return "Plan a small applied " + track.name + " problem and state how you will verify the result.";
                return "Plan a small " + track.name + " project that uses the concepts from the first three lessons.";
        }
    }

    static QuickCheck quickCheck(Track track, int lesson) {
        if (lesson == 3) {
            if ("Web technology".equals(track.category)) {
                return new QuickCheck("Which change most improves an accessible form?",
                        new String[]{"Remove all labels", "Associate each label with its input", "Use colour as the only signal", "Disable keyboard focus"},
                        1, "A label connected to its input gives the control an accessible name and improves usability.");
            }
            if ("Data technology".equals(track.category)) {
                return new QuickCheck("A data result is unexpectedly small. What should you inspect first?",
                        new String[]{"Chart colour", "Filters, missing values and source types", "The app icon", "Random row deletion"},
                        1, "Inspect the filter conditions and source data quality before changing the aggregation.");
            }
            if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) {
                return new QuickCheck("A command fails in a workflow. What is the best first step?",
                        new String[]{"Run random commands", "Read the exit code and error output", "Delete the repository", "Ignore the failure"},
                        1, "The command output and exit status provide evidence for isolating the failure.");
            }
            if ("AI & productivity".equals(track.category)) {
                return new QuickCheck("Which prompt instruction is most useful?",
                        new String[]{"Be vague", "State the goal, audience and constraints", "Ask for anything", "Remove the output format"},
                        1, "A clear goal, relevant context and explicit constraints make the task more precise.");
            }
            if ("Core foundations".equals(track.category)) {
                return new QuickCheck("What should you write before choosing a formula?",
                        new String[]{"Known values and the unknown", "A random answer", "Only the final unit", "An unrelated example"},
                        0, "Identify the known values and the unknown quantity before selecting a rule.");
            }
            return new QuickCheck("What is the best first debugging action?",
                    new String[]{"Change several lines at once", "Reproduce the issue and read the error", "Ignore the test", "Delete the project"},
                    1, "Reproduce the issue and inspect the error before making one controlled change.");
        }
        if (lesson == 4) {
            if ("Web technology".equals(track.category)) {
                return new QuickCheck("Which test is important for a responsive page?",
                        new String[]{"Check only one desktop width", "Test narrow screens and keyboard navigation", "Disable zoom", "Remove visible focus"},
                        1, "Responsive pages should work at different widths and remain usable with a keyboard.");
            }
            if ("Data technology".equals(track.category)) {
                return new QuickCheck("Which data edge case should a report check?",
                        new String[]{"Missing or duplicated values", "Only the file name", "The wallpaper", "Button radius"},
                        0, "Missing and duplicate values can change counts and averages, so they should be checked.");
            }
            if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) {
                return new QuickCheck("How do you make a workflow safer to repeat?",
                        new String[]{"Remove verification", "Check the working state and verify the result", "Hard-code a secret", "Run unreviewed changes"},
                        1, "Inspect the working state before the operation and verify the outcome afterwards.");
            }
            if ("AI & productivity".equals(track.category)) {
                return new QuickCheck("How should a generated response be evaluated?",
                        new String[]{"Accept every claim", "Compare it with the goal and check facts", "Judge only by length", "Skip review"},
                        1, "Evaluate relevance and factual accuracy against the prompt's stated goal.");
            }
            if ("Core foundations".equals(track.category)) {
                return new QuickCheck("Which check can reveal a calculation error?",
                        new String[]{"Estimate and verify units", "Ignore units", "Change the given values", "Round every value to zero"},
                        0, "An estimate and a unit check help identify implausible results.");
            }
            return new QuickCheck("Which input is a useful edge case for a divide(a, b) function?",
                    new String[]{"a = 4, b = 2", "b = 0", "a = 10, b = 5", "a = 8, b = 4"},
                    1, "A zero divisor is an important edge case that should be handled deliberately.");
        }
        if ("Web technology".equals(track.category)) {
            return new QuickCheck("What makes a small web project maintainable?",
                    new String[]{"One huge unstructured file", "Semantic HTML, reusable styles and accessible controls", "Text embedded as images", "Fixed width on every screen"},
                    1, "Clear structure, reusable styling and accessible controls make a page easier to improve.");
        }
        if ("Data technology".equals(track.category)) {
            return new QuickCheck("Which sequence is a sound data-report workflow?",
                    new String[]{"Guess, publish, delete", "Question, filter, summarise, validate", "Colour, crop, rename", "Aggregate without inspecting data"},
                    1, "Start with the question, select relevant records, summarise and validate the result.");
        }
        if ("Developer tooling".equals(track.category) || "DevOps & cloud".equals(track.category)) {
            return new QuickCheck("What should a repeatable workflow include?",
                    new String[]{"Untracked manual steps", "Clear commands and a verification check", "A shared plaintext password", "No version history"},
                    1, "Documented commands and a verification step help another developer reproduce the workflow.");
        }
        if ("AI & productivity".equals(track.category)) {
            return new QuickCheck("Which set forms a useful prompt structure?",
                    new String[]{"Goal, context, constraints, output format", "Only a greeting", "Unrelated facts", "No task statement"},
                    0, "A clear goal, relevant context, constraints and output format provide a reusable structure.");
        }
        if ("Core foundations".equals(track.category)) {
            return new QuickCheck("How should you validate a final answer?",
                    new String[]{"Check assumptions, estimate and units", "Accept the first result", "Ignore the question", "Remove every unit"},
                    0, "Check the assumptions, estimate and units to confirm the result is reasonable.");
        }
        return new QuickCheck("What is a good first step for a mini-project?",
                new String[]{"Build everything at once", "Define a small goal and split it into testable parts", "Skip naming and tests", "Copy an unrelated project"},
                1, "A small clear goal and testable parts make a project easier to build and debug.");
    }

    static String debugHelp(Track track, int lesson, String source) {
        if (source == null || source.trim().isEmpty()) {
            return "The editor is empty. Start with the example structure, then replace the sample values with your own solution.";
        }
        int safeLesson = Math.max(0, Math.min(lesson, 2));
        String required = track.requiredTokens[safeLesson];
        if (!source.contains(required)) {
            return "The exercise checker cannot find this required part: " + required
                    + "\n\n" + track.hints[safeLesson]
                    + "\n\nCheck spelling and punctuation; programming keywords are case-sensitive in many languages.";
        }
        if (!balancedDelimiters(source)) {
            return "The brackets or quotes do not balance. Match each opening parenthesis, brace or bracket with its closing pair, and close every string.";
        }
        if (("python".equals(track.id)) && source.contains(":") && source.contains("for ")
                && !source.contains("\n ")) {
            return "Python uses a colon at the end of a loop or function header. Indent the statements inside the block consistently.";
        }
        if (("java".equals(track.id) || "c".equals(track.id) || "cpp".equals(track.id))
                && !source.contains("return")) {
            return "Check the entry-point method and return path. Keep statements inside the correct braces.";
        }
        return track.hints[safeLesson]
                + "\n\nNext: make one change, check the brackets and review the expected result.";
    }

    static boolean validate(Track track, int lesson, String source) {
        return validationStatus(track, lesson, source) == NativeCore.SUBMISSION_VALID;
    }

    static int validationStatus(Track track, int lesson, String source) {
        if (track == null || source == null || source.trim().isEmpty()) {
            return NativeCore.SUBMISSION_INCOMPLETE;
        }
        int safeLesson = Math.max(0, Math.min(lesson, 2));
        return NativeCore.validateSubmission(validatorLanguage(track.id),
                source, track.requiredTokens[safeLesson]);
    }

    static String validationMessage(int status) {
        switch (status) {
            case NativeCore.SUBMISSION_VALID:
                return "Submission passed the Rust safety and lesson checks.";
            case NativeCore.SUBMISSION_UNSAFE:
                return "This submission contains a blocked unsafe pattern or an unbounded loop. Remove it; user code is not executed inside the app.";
            case NativeCore.SUBMISSION_TOO_LARGE:
                return "Submission is too large. Keep lesson source under 64 KB.";
            default:
                return "Not complete yet. Check the required lesson token, entry point and matching brackets, then use the Code Coach hint.";
        }
    }

    private static int validatorLanguage(String trackId) {
        if ("java".equals(trackId)) return 0;
        if ("c".equals(trackId) || "cpp".equals(trackId)) return 1;
        if ("rust".equals(trackId)) return 2;
        return 3;
    }
}
