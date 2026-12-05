using Svenska.Core.Content;
using Svenska.Core.Text;

namespace Svenska.Core.Exercises;

/// <summary>What an exercise item shows and expects.</summary>
public static class ExerciseText
{
    public const string Gap = "___";

    public const string Dictation = "dictation";
    public const string Cloze = "cloze";
    public const string Inflect = "inflect";
    public const string WordOrder = "word_order";
    public const string Translate = "translate";
    public const string SceneClick = "scene_click";
    public const string ListenChoose = "listen_choose";
    public const string Numbers = "numbers";
    public const string Dialogue = "dialogue";
    public const string FreeWrite = "free_write";

    /// <summary>Hear (and read) a form of a word, tap its picture. Generated for picture sets.</summary>
    public const string PictureChoose = "picture_choose";

    /// <summary>See the picture, hear the form, write it. Generated for picture sets.</summary>
    public const string PictureWrite = "picture_write";

    /// <summary>The types the exercise player can run as single items.</summary>
    public static readonly string[] Playable =
        [Dictation, Cloze, Inflect, WordOrder, Translate, SceneClick, ListenChoose, Numbers, FreeWrite];

    /// <summary>
    /// The types where the learner writes Swedish: every word must be known (rule 2).
    /// For free_write that is the model text in `sv`.
    /// </summary>
    public static readonly string[] Written = [Dictation, Cloze, Inflect, WordOrder, Translate, FreeWrite, PictureWrite];

    /// <summary>The types where the learner hears a Swedish sentence (`sv`) that has audio.</summary>
    public static readonly string[] Heard = [Dictation, ListenChoose, Numbers, PictureChoose, PictureWrite];

    /// <summary>
    /// All types of AGENTS.md. The picture types are played by the phone app; the desktop
    /// player does not show them yet.
    /// </summary>
    public static readonly string[] AllTypes = [.. Playable, Dialogue, PictureChoose, PictureWrite];

    /// <summary>The forms a picture exercise asks for a noun: en tomat, tomaten, tomater, tomaterna.</summary>
    public static readonly string[] PictureForms = ["a", "def", "pl", "pl_def"];

    /// <summary>The forms a picture exercise asks for an adjective: one person (arg), several people (arga).</summary>
    public static readonly string[] AdjectivePictureForms = ["one", "many"];

    /// <summary>The picture forms of a part of speech; empty if it cannot have a picture.</summary>
    public static string[] PictureFormsOf(string pos) => pos switch
    {
        "noun" => PictureForms,
        "adj" => AdjectivePictureForms,
        _ => [],
    };

    /// <summary>A plural form is shown by the picture with several things (or people).</summary>
    public static bool IsPluralForm(string form) => form is "pl" or "pl_def" or "many";

    /// <summary>A choice of a picture_choose item: "tomat:one" or "tomat:many".</summary>
    public static string PictureOption(string lemma, bool many) => $"{lemma}:{(many ? "many" : "one")}";

    /// <summary>"tomat:many" → ("tomat", true). Null if the text is not a picture option.</summary>
    public static (string Lemma, bool Many)? ParsePictureOption(string option)
    {
        var colon = option.LastIndexOf(':');
        if (colon <= 0)
            return null;
        return option[(colon + 1)..] switch
        {
            "one" => (option[..colon], false),
            "many" => (option[..colon], true),
            _ => null,
        };
    }

    /// <summary>What the learner must type or choose.</summary>
    public static string Expected(ExerciseItem item) => item.Type switch
    {
        Cloze or Inflect or Numbers or ListenChoose => item.Answer ?? "",
        _ => item.Answer ?? item.Sv ?? "",
    };

    /// <summary>The complete Swedish text of the item, with the gap filled.</summary>
    public static string FullSentence(ExerciseItem item) => item.Type switch
    {
        Cloze => (item.Sv ?? "").Replace(Gap, item.Answer ?? ""),
        Inflect => item.Answer ?? "",
        _ => item.Sv ?? "",
    };

    /// <summary>
    /// The words of a word_order item in a mixed order. The order depends only on the
    /// sentence, so an item looks the same every time.
    /// </summary>
    public static List<string> ShuffledTokens(string sentence, IReadOnlyCollection<string> names)
    {
        var tokens = Tokenizer.Tokens(sentence);
        if (tokens.Count > 0 && !names.Contains(tokens[0]))
            tokens[0] = tokens[0].ToLowerInvariant(); // a capital would give the first word away
        if (tokens.Count < 2)
            return tokens;

        var original = tokens.ToList();
        var random = new Random(sentence.Aggregate(17, (hash, c) => unchecked(hash * 31 + c)));
        for (var i = tokens.Count - 1; i > 0; i--)
        {
            var j = random.Next(i + 1);
            (tokens[i], tokens[j]) = (tokens[j], tokens[i]);
        }
        if (tokens.SequenceEqual(original))
            tokens = [.. original.Skip(1), original[0]];
        return tokens;
    }
}
