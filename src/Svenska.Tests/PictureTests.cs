using Svenska.Core.Audio;
using Svenska.Core.Content;
using Svenska.Core.Exercises;
using Svenska.Core.Generation;
using Svenska.Validator;

namespace Svenska.Tests;

public class PictureTests
{
    private static FakeSaldo Saldo() => new FakeSaldo()
        .Add("tomat", "nn", "en", "tomat=sg indef nom", "tomaten=sg def nom", "tomater=pl indef nom", "tomaterna=pl def nom")
        .Add("päron", "nn", "ett", "päron=sg indef nom", "päronet=sg def nom", "päron=pl indef nom", "päronen=pl def nom")
        .Add("morot", "nn", "en", "morot=sg indef nom", "moroten=sg def nom", "morötter=pl indef nom", "morötterna=pl def nom")
        .Add("ärta", "nn", "en", "ärta=sg indef nom", "ärtan=sg def nom", "ärter=pl indef nom", "ärtor=pl indef nom",
            "ärterna=pl def nom", "ärtorna=pl def nom")
        .Add("kosta", "vb", null, "kosta=inf aktiv", "kostar=pres ind aktiv")
        .Add("arg", "av", null, "arg=pos indef sg u nom", "argt=pos indef sg n nom", "arga=pos indef pl nom")
        .Add("ledsen", "av", null, "ledsen=pos indef sg u nom", "ledset=pos indef sg n nom", "ledsna=pos indef pl nom")
        .Add("glad", "av", null, "glad=pos indef sg u nom", "glatt=pos indef sg n nom", "glada=pos indef pl nom");

    private const string Pack = """
        theme: mat
        title: Mat
        words:
          - { lemma: tomat, pos: noun, gender: en,  level: A1, gloss: tomato, picture: tomat }
          - { lemma: päron, pos: noun, gender: ett, level: A1, gloss: pear, picture: paron }
          - { lemma: morot, pos: noun, gender: en,  level: A1, gloss: carrot, picture: morot }
          - { lemma: ärta,  pos: noun, gender: en,  level: A1, gloss: pea, picture: arta, forms: { pl: ärtor, pl_def: ärtorna } }
          - { lemma: kosta, pos: verb, level: A1, gloss: to cost }
          - { lemma: arg,    pos: adj, level: A1, gloss: angry, picture: arg }
          - { lemma: ledsen, pos: adj, level: A1, gloss: sad, picture: ledsen }
          - { lemma: glad,   pos: adj, level: A1, gloss: happy, picture: glad }
        """;

    private const string Sets = """
        - id: frukt-gront
          title: "Frukt och grönt"
          en: "Fruit and vegetables"
          words: [tomat, päron, morot, ärta]
        - id: kanslor
          title: "Känslor"
          en: "Feelings"
          words: [arg, ledsen, glad]
        """;

    private static TempDir Course(string pack = Pack, string sets = Sets, params string[] withoutPictures)
    {
        var dir = new TempDir();
        dir.Write("levels.yaml", "A1:\n  grammar: [en_ett, def_singular, plural_indef, adjective_agreement_basic]\nA2:\n  grammar: [plural_def]\n");
        dir.Write("grammar.yaml", """
            - { id: en_ett, level: A1, title: En and ett, card: x }
            - { id: def_singular, level: A1, title: Definite, card: x }
            - { id: plural_indef, level: A1, title: Plural, card: x }
            - { id: adjective_agreement_basic, level: A1, title: Adjectives, card: x }
            - { id: plural_def, level: A2, title: Definite plural, card: x }
            """);
        dir.Write("tags.yaml", "nouns: [food]\nverbs: []\nadjectives: []\n");
        dir.Write("frames.yaml", "[]\n");
        dir.Write("themes/mat.yaml", pack);
        dir.Write("pictures.yaml", sets);
        foreach (var name in new[] { "tomat", "paron", "morot", "arta", "arg", "ledsen", "glad" })
        foreach (var file in new[] { name, name + "-many" })
            if (!withoutPictures.Contains(file))
                dir.Write($"pictures/{file}.svg", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"/>");
        return dir;
    }

    private static List<ExerciseItem> Generate(TempDir dir)
    {
        var (course, issues) = ContentLoader.Load(dir.Path);
        Assert.Empty(issues);
        return new DrillGenerator(course, Saldo()).GeneratePictures(course.PictureSets[0]).File.Items;
    }

    private static List<ContentIssue> Errors(TempDir dir)
    {
        var (course, issues) = ContentLoader.Load(dir.Path);
        issues.AddRange(CourseValidator.Validate(course, Saldo(), dir.Path));
        return issues.Where(i => i.Severity == Severity.Error).ToList();
    }

    [Fact]
    public void Every_word_is_asked_in_four_forms_both_by_choosing_and_by_writing()
    {
        using var dir = Course();
        var items = Generate(dir);

        Assert.Equal(4 * 4, items.Count(i => i.Type == ExerciseText.PictureChoose));
        Assert.Equal(4 * 4, items.Count(i => i.Type == ExerciseText.PictureWrite));
        var tomat = items.Where(i => i.Lemma == "tomat" && i.Type == ExerciseText.PictureWrite).Select(i => i.Sv).ToList();
        Assert.Equal(["en tomat", "tomaten", "tomater", "tomaterna"], tomat);
        Assert.Contains(items, i => i.Sv == "ett päron" && i.Form == "a");
        Assert.Contains(items, i => i.Sv == "morötter" && i.Form == "pl");
        Assert.All(items.Where(i => i.Type == ExerciseText.PictureWrite), i => Assert.Equal(i.Sv, i.Answer));
    }

    [Fact]
    public void The_pack_chooses_between_two_plurals()
    {
        using var dir = Course();
        var items = Generate(dir);

        Assert.Contains(items, i => i.Lemma == "ärta" && i.Form == "pl" && i.Sv == "ärtor");
        Assert.Contains(items, i => i.Lemma == "ärta" && i.Form == "pl_def" && i.Sv == "ärtorna");
        Assert.DoesNotContain(items, i => i.Sv == "ärter");
    }

    [Fact]
    public void A_choice_shows_the_word_in_both_numbers_and_two_other_words()
    {
        using var dir = Course();
        var choose = Generate(dir).Where(i => i.Type == ExerciseText.PictureChoose).ToList();

        var plural = choose.First(i => i.Lemma == "tomat" && i.Form == "pl_def");
        Assert.Equal("tomat:many", plural.Answer);
        Assert.Equal(4, plural.Options.Distinct().Count());
        Assert.Contains("tomat:one", plural.Options);
        Assert.Equal(2, plural.Options.Count(o => !o.StartsWith("tomat:")));
        Assert.Equal(["plural_def"], plural.Grammar);
        Assert.Equal("päron:one", choose.First(i => i.Lemma == "päron" && i.Form == "def").Answer);
    }

    [Fact]
    public void Output_is_the_same_every_time()
    {
        using var dir = Course();
        var (course, _) = ContentLoader.Load(dir.Path);
        string Yaml() => DrillGenerator.ToYaml(new DrillGenerator(course, Saldo()).GeneratePictures(course.PictureSets[0]).File);

        Assert.Equal(Yaml(), Yaml());
    }

    [Fact]
    public void The_generated_picture_course_is_valid()
    {
        using var dir = Course();
        dir.WriteGenerated(Saldo());

        Assert.Empty(Errors(dir));
    }

    [Fact]
    public void A_missing_drawing_is_an_error()
    {
        using var dir = Course(withoutPictures: "tomat-many");
        dir.WriteGenerated(Saldo());

        Assert.Contains(Errors(dir), e => e.Message.Contains("pictures/tomat-many.svg is missing"));
    }

    [Fact]
    public void A_set_word_without_a_picture_or_a_picture_on_a_verb_is_an_error()
    {
        using var noPicture = Course(pack: Pack.Replace(", picture: morot }", " }"));
        Assert.Contains(Errors(noPicture), e => e.Message.Contains("'morot' has no picture"));

        using var verb = Course(pack: Pack.Replace("gloss: to cost }", "gloss: to cost, picture: tomat }"));
        Assert.Contains(Errors(verb), e => e.Message.Contains("only nouns and adjectives have pictures"));
    }

    [Fact]
    public void Rule_8_a_picture_file_that_is_out_of_date()
    {
        using var dir = Course();
        dir.WriteGenerated(Saldo());
        dir.Write("pictures.yaml", Sets.Replace("[tomat, päron, morot, ärta]", "[tomat, päron, morot]"));

        Assert.Contains(Errors(dir), e => e.Rule == 8 && e.File == "generated/pictures-frukt-gront.yaml");
    }

    [Fact]
    public void The_forms_that_are_heard_get_audio_at_both_speeds()
    {
        using var dir = Course();
        dir.WriteGenerated(Saldo());
        var (course, _) = ContentLoader.Load(dir.Path);
        var lines = AudioFiles.Lines(course);

        Assert.Contains(("tomaterna", false), lines);
        Assert.Contains(("tomaterna", true), lines);
        Assert.Contains(("ett päron", false), lines);
    }

    [Fact]
    public void An_adjective_is_asked_for_one_person_and_for_several()
    {
        using var dir = Course();
        var (course, issues) = ContentLoader.Load(dir.Path);
        Assert.Empty(issues);
        var items = new DrillGenerator(course, Saldo()).GeneratePictures(course.PictureSets[1]).File.Items;

        Assert.Equal(3 * 2, items.Count(i => i.Type == ExerciseText.PictureChoose));
        Assert.Equal(3 * 2, items.Count(i => i.Type == ExerciseText.PictureWrite));
        Assert.Contains(items, i => i.Lemma == "arg" && i.Form == "one" && i.Sv == "arg");
        Assert.Contains(items, i => i.Lemma == "ledsen" && i.Form == "many" && i.Sv == "ledsna");
        Assert.Contains(items, i => i.Type == ExerciseText.PictureChoose && i.Sv == "arga" && i.Answer == "arg:many");
        Assert.All(items, i => Assert.Equal(["adjective_agreement_basic"], i.Grammar));
    }
}
